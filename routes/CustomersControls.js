const controllers = {}

//Views - Controllers
controllers.list = (req,res) =>{
    res.send("List View")
};
controllers.getdata = (req,res) =>{
    req.getConnection((err,conn)=>{
        conn.query("SELECT * FROM user",(err,customers)=>{
            if(err){
                res.json(err)
            };
            res.render("customers",{
                data:customers
            })
            console.log(customers)

        });
    }
    )
}
controllers.save = (req,res) =>{
    req.getConnection((err,conn)=>{
        console.log(req.body);
        conn.query("INSERT INTO user set ?",[req.body],(err,rows)=>{
            console.log(rows);
            res.send("Works :)")
        })

    })
}

controllers.delete = (req,res) =>{
    req.getConnection((err,conn)=>{
        conn.query("DELETE FROM user WHERE id = ?",[req.params.id],(err,rows)=>{
            if(err){
                res.send(err)
            }
            res.redirect("/hello")
        })
    })
}

/*
export const updateCustomer = async (req, res) => {
  const { id } = req.params;
  const newCustomer = req.body;
  await pool.query("UPDATE customer set ? WHERE id = ?", [newCustomer, id]);
  res.redirect("/");
};
*/

export default controllers;