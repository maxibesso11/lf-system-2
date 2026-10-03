import { createTransport } from "nodemailer";
import { DB_HOST, EMAIL_PASS, EMAIL_USER, PORT } from "../config.js";
import cookieSession from "./cookies.js";



const errControls = {}
const emailConfig = {
    host: "smtp.gmail.com",
    port: "465",
    secure: true, 
    auth: {
        user: EMAIL_USER,
        pass: EMAIL_PASS
    },
    tls: { rejectUnauthorized: false }
  }

const mailOptions = (err) => {
    const options = {
        from:"no-reply@lafortaleza.com",
        to:"maxibesso11@gmail.com",
        subject:"Error inesperado",
        html:"<h3>Un error inesperado ha ocurrido en el sistema de la fortaleza</h3> <h5>"+err+"</h5>"
    }
    return options
}



errControls.manage = (req,res) => {
    const transporter = createTransport(emailConfig)
    transporter.verify((err,success)=>{
        if(!err){
            transporter.sendMail(mailOptions(req.body.err),(err,success)=>{
                if(!err){
                    res.json({success:true})
                } else {
                    res.json({success:false})
                }
            })
        } res.json({succces:false})
    })
}



export default errControls