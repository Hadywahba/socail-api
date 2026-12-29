"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const modules_1 = require("./modules");
const middleware_1 = require("./middleware");
const connection_db_1 = require("./DB/connection.db");
const config_1 = require("./config");
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const cors_2 = require("./common/utils/cors");
const app = (0, express_1.default)();
app.use(express_1.default.json());
app.use((0, helmet_1.default)(), (0, cors_1.default)((0, cors_2.corsOptions)()), (req, res, next) => {
    next();
});
(0, connection_db_1.bootstrapDB)(app, config_1.PORT);
app.get('/', (req, res) => res.send('Welcome To Our Social API'));
app.use('/auth', modules_1.authenticationController);
app.use('/user', modules_1.userController);
app.all('/*dummy', (req, res) => {
    res.status(404).json({ message: 'Not Found Routes' });
});
app.use(middleware_1.globalErrorHandling);
