import bcrypt from "bcrypt-nodejs";
import cookieSession from "./cookies.js";
const userControls = {};

const encryptPassword = ((pass) =>{
    return  bcrypt.hashSync(pass,bcrypt.genSaltSync(10))
  } 
  )

userControls.insert = (req,res)=>{
    if(cookieSession.verifyCookie(req,3)){
        const data = req.body;
    req.getConnection((err,conn)=>{
        if(!err){
            req.body = {user_name:data.user_name,password:encryptPassword(data.password),email:data.email,access_level:data.access_level}
        conn.query("INSERT INTO USERS set ?",[req.body],(err,rows)=>{
            if(err){
                res.render("err",{err:err})
            } else {
                res.redirect("/users")
            }
        })
        } else { res.render("err",{err:err}) }
    })
    } else { res.redirect("/login") }
}

userControls.delete = (req,res) =>{
    if(cookieSession.verifyCookie(req,3)){
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query("DELETE FROM USERS WHERE id = ?",[req.params.id],(err,rows)=>{
                    if(err){
                        res.render("err",{err:err})
                    } else {
                        res.redirect("/users")
                    }
            })
        } else { res.render("err",{err:err}) } })
    } else { res.redirect("/login") }
}

// Cambia la contraseña de un usuario (incluido el administrador). Solo el administrador.
userControls.changePassword = (req,res) =>{
    if(cookieSession.verifyCookie(req,3)){
        const password = String(req.body.password || "")
        if(password=="" || password!=req.body.password_confirm){
            return res.redirect("/users?msg=password_error")
        }
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query("UPDATE USERS SET password = ? WHERE id = ?",[encryptPassword(password),req.params.id],(err,rows)=>{
                    if(err){
                        res.render("err",{err:err})
                    } else {
                        res.redirect("/users?msg=" + (rows.affectedRows ? "password_ok" : "password_error"))
                    }
                })
            } else { res.render("err",{err:err}) }
        })
    } else { res.redirect("/login") }
}


export default userControls;
