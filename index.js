import express from  "express";
import morgan from "morgan";
import path from "path";
import mysql from "mysql2";
import myConnection from "express-myconnection";
import router from "./routes/routes.js";
import cookieParser from "cookie-parser";

import { DB_HOST,DB_NAME,DB_PASSWORD,DB_PORT,DB_USER,PORT } from "./config.js";

const app = express();

app.use(cookieParser("secret"));


app.use(morgan("dev"));
app.use(myConnection(mysql,{
    host:DB_HOST,
    user:DB_USER,
    password:DB_PASSWORD,
    port:DB_PORT,
    database:DB_NAME,
}))
app.use(express.urlencoded({extended:false}))

//settings
const __dirname = path.resolve(path.dirname(''));
app.set("view engine","ejs")
app.set("views",path.join(__dirname,"views"))
app.set("port",PORT)


//routes
app.use("/",router)

app.listen(app.get("port"),()=>{
    console.log("Server listen on port 3000.")
}); 