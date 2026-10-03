import passport from "passport";
import cookieParser from "cookie-parser";
import session from "express-session";
import { Strategy } from "passport-local";

app.use(cookieParser("mySecret"))
app.use(session({
  secret:"mySecret",
  resave:true,
  saveUninitialized:true
}));
app.use(passport.initialize());
app.use(passport.session())
passport.use(new Strategy((username,password,done)=>{
   
}))