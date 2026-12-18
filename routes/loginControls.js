import bcrypt from "bcrypt-nodejs";
import passport from "passport";
import cookieSession from "./cookies.js";
import { DB_PASSWORD } from "../config.js"

const LoginControls = {};


const encryptPassword = ((pass) =>{
    return  bcrypt.hashSync(pass,bcrypt.genSaltSync(10))
  } 
  )
  
const comparePassword = ((pass)=>{
      return bcrypt.compareSync(pass,this.password)
  })

LoginControls.login = (req,res) =>{
    res.render("login", { error: req.query.error === "1", logueado: cookieSession.verifyCookie(req, 1) });
};

LoginControls.home = (req,res) => {
    if(cookieSession.verifyCookie(req,3)){
        res.send("YOU ARE AUTORIZED TO BE IN THIS PAGE")
    } else {
        res.redirect("/login")
    }
}

LoginControls.closeSession = (req,res) =>{
    res.clearCookie("access");
    res.clearCookie("user");
    res.redirect("/login");
}




LoginControls.LoginCheck = (req,res)=>{
    const userData = req.body
    req.getConnection((err,conn)=>{
        if(!err){
            conn.query("SELECT * FROM USERS WHERE USER_NAME = ?",[userData.username],(err,rows)=>{
                if(!err){
                    if(rows.length==0){
                        res.redirect("/login?error=1")
                    } else {
                        if(bcrypt.compareSync(userData.password,rows[0].password)){
                            const token = cookieSession.createCookie(rows[0].access_level)
                            const opcionesCookie = {maxAge:28800000,httpOnly:true,sameSite:"lax",secure:req.secure,signed:true}
                            res.cookie("access",token,opcionesCookie)
                            res.cookie("user",rows[0].user_name,opcionesCookie)

                            //  res.cookie("access",rows[0].access_level,{maxAge:28800000,httpOnly:true,secure:true})
                            res.redirect("/panel")
                        } else{
                            res.redirect("/login?error=1")
                        }
                    }   
                } else {
                    res.render("err",{err:err})
                }
            })
        } else {
            res.render("err",{err:err})
        }
    })
}

LoginControls.adminUser = (req,res) => {
    req.getConnection((err,conn)=>{
        if(!err){
            conn.query("SELECT * FROM USERS",(err,rows)=>{
                if(!err){
                    if(rows.length==0){
                        const data = {user_name:"admin",password:encryptPassword(DB_PASSWORD),email:"maxibesso11@gmail.com",access_level:3}
                        conn.query("INSERT INTO USERS SET ?",[data],(err,rows)=>{
                            if(!err){ res.redirect("/login") } else { res.render("err",{err:err}) }
                        })
                    } else { res.redirect("/login") }
                } else { res.render("err",{err:err}) }
            })
        } else { res.render("err",{err:err}) }
    })
}




export default LoginControls;