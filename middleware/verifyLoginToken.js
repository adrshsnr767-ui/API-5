const jwt  = require("jsonwebtoken");

const vefifyLoginToken =  (req , res , next )=>{
 const loginToken  = req.cookies.loginToken;
 if(!loginToken){
    return res.status(404).json({
        message:"Token Expired LoginIn again"
    })
 }
 try {
    const validate =  jwt.verify(loginToken , process.env.JWT_SECRETE_KEY);
    req.user = validate;
    next();
 } catch (error) {
    res.status(500).json({
      message: "failed to verify token ",
      error: error.message,
    });
 }
}
module.exports = vefifyLoginToken;