import jwt from "jsonwebtoken";
import AuthConfig from "../../config/auth";
export default (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ erro: "Token was not provided" });
  }

  const [, token] = authHeader.split(" ");

  try {
    const decoded = jwt.verify(token, AuthConfig.secret);
    req.userId = decoded.id;
    console.log({ decoded });
    return next();
    // eslint-disable-next-line no-unused-vars
  } catch (error) {
    return res.status(401).json({ error: "Token invalid" });
  }
};
