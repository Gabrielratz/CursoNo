import "dotenv/config";
export default {
  host: process.env.mail_host,
  port: process.env.mail_port,
  auth: {
    user: process.env.mail_user,
    pass: process.env.mail_pass,
  },
  default: {
    from: "Sistema <naoresponda@exemplo.com>",
  },
};
