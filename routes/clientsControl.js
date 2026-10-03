import cookieSession from "./cookies.js";

const clientControls = {};

clientControls.get = (req,res) => {
    if(cookieSession.verifyCookie(req,1)){
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query("SELECT * FROM CLIENT ORDER BY NAME",(err,rows)=>{
                    if(!err){
                        res.json(rows)
                    } else {  res.render("err",{err:err}) }
                })
            } else { res.render("err",{err:err}) }
        })
    } else { res.redirect("/login") }
}

clientControls.create = (req,res) => {
    if(cookieSession.verifyCookie(req,1)){
        req.getConnection((err,conn)=>{
            if(!err){
                //const data = {name:"name",intermediary:false}
                const data = req.body
                if(data.intermediary == "on"){
                    data.intermediary = true
                } else { data.intermediary = false }
                conn.query("INSERT INTO CLIENT SET ?",[data],(err,rows)=>{
                    if(!err){
                        res.redirect("/carriage")
                    } else {  res.render("err",{err:err}) }
                })
            } else {  res.render("err",{err:err}) }
        })
    }
 }

 clientControls.update = (req,res) => {
    if(cookieSession.verifyCookie(req,1)){
        req.getConnection((err,conn)=>{
            if(!err){
                const data = req.body;
                const id  = req.params.id;
                conn.query("UPDATE CLIENT SET ? WHERE ID = ?",[data,id],(err,rows)=>{
                    if(!err){
                        res.redirect("/carriage")
                    } else {  res.render("err",{err:err}) }
                })
            } else {  res.render("err",{err:err}) }
        })
    }
 }

 clientControls.delete = (req,res) => {
    if(cookieSession.verifyCookie(req,3)){
        req.getConnection((err,conn)=>{
            if(!err){
                const id  = req.params.id;
                conn.query("DELETE FROM CLIENT WHERE ID = ?",[id],(err,rows)=>{
                    if(!err){
                        res.redirect("/carriage")
                    } else {  res.render("err",{err:err}) }
                })
            } else { res.render("err",{err:err}) }
        })
    } else { res.redirect("/carriage") }
 } 


export default clientControls;