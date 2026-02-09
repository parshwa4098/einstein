const { Sequelize } = require("sequelize");
const db = new Sequelize("flamekaizer", "root", "parshwa@10", {
  dialect: "mysql",
  host: "localhost",
});
module.exports=db