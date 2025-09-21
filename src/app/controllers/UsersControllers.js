import * as Yup from "yup";
import { Op } from "sequelize";
import { parseISO } from "date-fns";
import User from "../models/User";
import Queue from "../../lib/Queue";
import WelcomeEmailJob from "../jobs/WelcomeEmailJob";

class UsersController {
  async index(req, res) {
    const {
      name,
      email,
      createdBefore,
      createdAfter,
      updatedBefore,
      updatedAfter,
      sort,
    } = req.query;

    const page = req.query.page || 1;
    const limit = req.query.limit || 25;

    let where = {};
    let order = [];

    if (name) {
      where = {
        ...where,
        name: {
          [Op.iLike]: name,
        },
      };
    }
    if (email) {
      where = {
        ...where,
        email: {
          [Op.iLike]: email,
        },
      };
    }

    if (createdBefore) {
      where = {
        ...where,
        createdAt: {
          [Op.lte]: parseISO(createdBefore),
        },
      };
    }

    if (createdAfter) {
      where = {
        ...where,
        createdAt: {
          [Op.gte]: parseISO(createdAfter),
        },
      };
    }

    if (updatedBefore) {
      where = {
        ...where,
        updatedAt: {
          [Op.lte]: parseISO(updatedBefore),
        },
      };
    }

    if (updatedAfter) {
      where = {
        ...where,
        updatedAt: {
          [Op.gte]: parseISO(updatedAfter),
        },
      };
    }

    if (sort) {
      order = sort.split(",").map((item) => item.split(":"));
    }
    const data = await User.findAll({
      attributes: { exclude: ["password", "password_hash"] },
      where,
      order,
      limit,
      offset: limit * page - limit,
    });

    return res.json(data);
  }
  async show(req, res) {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ["password", "password_hash"] },
    });

    if (!user) {
      return res.status(404).json();
    }

    const { id, name, email, createdAt, updatedAt } = user;

    return res.json({ id, name, email, createdAt, updatedAt });
  }
  async create(req, res) {
    const schema = Yup.object().shape({
      name: Yup.string().required(),
      email: Yup.string().email().required(),
      password: Yup.string().min(8).required(),
      passwordConfirmation: Yup.string().when("password", (password, field) =>
        password ? field.required().oneOf([Yup.ref("password")]) : field
      ),
    });

    if (!(await schema.isValid(req.body))) {
      return res.status(400).json({ error: "Erro on validate schema" });
    }
    const { id, name, email, file_id, createdAt, updatedAt } =
      await User.create(req.body);

    await Queue.add(WelcomeEmailJob.key, { name, email });

    return res
      .status(201)
      .json({ id, name, email, createdAt, updatedAt, file_id });
  }
  async update(req, res) {
    const schema = Yup.object().shape({
      name: Yup.string(),
      email: Yup.string().email(),
      file_id: Yup.number(), // agora também pode atualizar file_id
      oldPassword: Yup.string().min(8),
      password: Yup.string()
        .min(8)
        .when("oldPassword", {
          is: (val) => !!val,
          then: (schema) => schema.required(),
          otherwise: (schema) => schema.notRequired(),
        }),
      passwordConfirmation: Yup.string().when("password", {
        is: (val) => !!val,
        then: (schema) => schema.required().oneOf([Yup.ref("password")]),
        otherwise: (schema) => schema.notRequired(),
      }),
    });

    try {
      await schema.validate(req.body, { abortEarly: false });
    } catch (err) {
      return res
        .status(400)
        .json({ error: "Erro na validação", messages: err.errors });
    }

    const user = await User.findByPk(req.params.id);

    if (!user) {
      return res.status(404).json({ error: "Usuário não encontrado" });
    }

    const { oldPassword } = req.body;

    if (oldPassword && !(await user.checkPassword(oldPassword))) {
      return res.status(401).json({ error: "Senha antiga não confere" });
    }

    // aqui só atualiza o que realmente veio no req.body
    await user.update(req.body);

    const updatedUser = await User.findByPk(req.params.id, {
      attributes: ["id", "name", "email", "file_id", "createdAt", "updatedAt"],
    });

    return res.status(200).json(updatedUser);
  }

  async destroy(req, res) {
    const user = await User.findByPk(req.params.id);

    if (!user) {
      return res.status(404).json();
    }
    await user.destroy();
    return res.json();
  }
}

export default new UsersController();
