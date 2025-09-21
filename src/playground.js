// eslint-disable-next-line no-unused-vars
import { Op } from "sequelize";
import "./database";
// eslint-disable-next-line no-unused-vars
import Customer from "./app/models/Customer";
// eslint-disable-next-line no-unused-vars
import Contact from "./app/models/Contact";

class Playground {
  static async play() {
    // const customers = await Customer.scope("active").findAll();
    // console.log(JSON.stringify(customers, null, 2));
    //   const customers = await Customer.findAll({
    //     include: [
    //       {
    //         model: Contact,
    //         where: {
    //           status: "ACTIVE",
    //         },
    //         required: false,
    //       },
    //     ],
    //     order: [["name", "DESC"]],
    //     limit: 25,
    //     offset: 25 * 1 - 25,
    //   });
    //   console.log(JSON.stringify(customers, null, 2));
    // }
  }
}

Playground.play();
