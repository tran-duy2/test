const express = require("express");
const { login } = require("./identity.controller");

const router = express.Router();

router.post("/login", login);

module.exports = router;