const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const bodyParser = require("body-parser");

const app = express();

app.use(cors());
app.use(bodyParser.json());

/* THIS LINE SERVES FRONTEND FILES */
app.use(express.static("public"));

/* Database connection */

const db = mysql.createConnection({
host:"localhost",
user:"root",
password:"Raju@9019",
database:"movie_booking"
});

db.connect((err)=>{
if(err) throw err;
console.log("Database Connected");
});


/* Register API */

app.post("/register",(req,res)=>{

const {username,email,password} = req.body;

db.query(
"INSERT INTO users(username,email,password) VALUES(?,?,?)",
[username,email,password],
(err,result)=>{
if(err){
res.json({message:"Registration Failed"});
}
else{
res.json({message:"Registration Successful"});
}
});

});


/* Login API */

app.post("/login",(req,res)=>{

const {username,password}=req.body;

db.query(
"SELECT * FROM users WHERE username=? AND password=?",
[username,password],
(err,result)=>{

if(result.length>0){
res.json({message:"Login Success"});
}
else{
res.json({message:"User not found"});
}

});

});

/*BOOKING API*/

app.post("/book",(req,res)=>{

const {username,movie,category,tickets}=req.body

db.query(
"SELECT available_seats FROM movies WHERE name=?",
[movie],
(err,result)=>{

let seats=result[0].available_seats

if(seats<tickets){
return res.json({message:"Not enough seats"})
}

let newSeats=seats-tickets

db.query(
"UPDATE movies SET available_seats=? WHERE name=?",
[newSeats,movie]
)

db.query(
"INSERT INTO bookings(username,movie_name,seat_category,tickets) VALUES(?,?,?,?)",
[username,movie,category,tickets],
(err,result)=>{

res.json({
message:"Booking Successful",
bookingId:result.insertId
})

})

})

})
/*CANCEL API*/
app.post("/cancel",(req,res)=>{

const {bookingId}=req.body

db.query(
"SELECT movie_name,tickets FROM bookings WHERE id=?",
[bookingId],
(err,result)=>{

let movie=result[0].movie_name
let tickets=result[0].tickets

db.query(
"UPDATE movies SET available_seats = available_seats + ? WHERE name=?",
[tickets,movie]
)

db.query(
"DELETE FROM bookings WHERE id=?",
[bookingId]
)

res.json({
message:"Booking Cancelled. Refund will be done in 3 days"
})

})

})

/*movie details api*/
app.get("/movie/:name",(req,res)=>{

const movie=req.params.name

db.query(
"SELECT * FROM movies WHERE name=?",
[movie],
(err,result)=>{

if(err) throw err

res.json(result[0])

})

})
app.listen(5000,()=>{
console.log("Server running on port 5000");
});