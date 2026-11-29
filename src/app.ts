import express, {
  type Application,
  type Request,
  type Response,
} from "express";

import config from "./config";
import { initDB, pool } from "./db";

import cors from "cors"
import cookieParser from "cookie-parser"

const app: Application = express();
// const port = 5000;

const corsOptions = {
  origin : 'http://localhost:3000',
  optionsSuccessStatus:200
}
app.use(cors(corsOptions));
app.use(cookieParser())
app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true })); // extended for nexted data



app.get("/", (req: Request, res: Response) => {
  // console.log(req);
  // res.send('Hello World!');
  res.status(200).json({
    success: true,
    message: "This is root route",
    author: "TAWSiF",
  });
});



export default app