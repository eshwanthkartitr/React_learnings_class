import express from 'express';
import cors from 'cors';
import HelloController from "./controllers/hello-controller.js";
import UsersController from "./controllers/users/users-controller.js";
import TuitsController from "./controllers/tuits/tuits-controller.js";

const app = express();
app.use(cors());
app.use(express.json());

console.log('Server started at http://localhost:4000');

HelloController(app);
UsersController(app);
TuitsController(app);

app.listen(4000);