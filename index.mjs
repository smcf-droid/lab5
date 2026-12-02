import express from 'express';
import mysql from 'mysql2/promise';

const app = express();

app.set('view engine', 'ejs');
app.use(express.static('public'));

//for Express to get values using POST method
app.use(express.urlencoded({extended:true}));

//setting up database connection pool
const pool = mysql.createPool({
    host: "o3iyl77734b9n3tg.cbetxkdyhwsb.us-east-1.rds.amazonaws.com",
    user: "pd4mhjlhe0by8g2r",
    password: "q7hc30z6uvrdam8o",
    database: "vixix63f8vhf6bgi",
    connectionLimit: 10,
    waitForConnections: true
});

//routes
app.get('/', async (req, res) => {
    let sql = `SELECT authorId, firstName, lastName FROM q_authors ORDER BY lastName`;
    const [rows] = await pool.query(sql);
    let categorySql = `SELECT DISTINCT category FROM q_quotes ORDER BY category`;
    const [categoryRows] = await pool.query(categorySql);
    res.render("index", {"authors":rows, "categories":categoryRows});
});

app.get('/searchByKeyword', async (req, res) => {
    let keyword = req.query.keyword;
    let sql = `SELECT authorId, firstName, lastName, quote 
                FROM q_quotes 
                NATURAL JOIN q_authors  
                WHERE quote LIKE ?`;
    let sqlParams = [`%${keyword}%`];
    const [rows] = await pool.query(sql, sqlParams);
    res.render("results", {"quotes": rows});
});

app.get('/searchByAuthor', async (req, res) => {
    let userAuthorId = req.query.authorId;
    let sql = `SELECT authorId, firstName, lastName, quote 
                FROM q_quotes 
                NATURAL JOIN q_authors  
                WHERE authorID = ?`;
    let sqlParams = [userAuthorId];
    const [rows] = await pool.query(sql, sqlParams);
    res.render("results", {"quotes": rows});
});

app.get('/searchByCategory', async (req, res) => {
    let userCategory = req.query.category;
    let sql = `SELECT authorId, firstName, lastName, quote 
                FROM q_quotes
                NATURAL JOIN q_authors
                WHERE category = ?`;
    let sqlParams = [userCategory];
    const [rows] = await pool.query(sql, sqlParams);
    res.render("results", {"quotes": rows});
});

app.get('/searchByLikes', async (req, res) => {
    let minLikes = req.query.minLikes;
    let maxLikes = req.query.maxLikes;
    let sql = `SELECT authorId, firstName, lastName, quote 
                FROM q_quotes
                NATURAL JOIN q_authors
                WHERE likes BETWEEN ? AND ?`;
    let sqlParams = [minLikes, maxLikes];
    const [rows] = await pool.query(sql, sqlParams);
    
    res.render("results", {"quotes": rows});
});

app.get('/api/author/:id', async (req, res) => {
  let authorId = req.params.id;
  let sql = `SELECT *
            FROM q_authors
            WHERE authorId = ?`;           
  let [rows] = await pool.query(sql, [authorId]);
  res.send(rows)
});

app.get('/api/category/:id', async (req, res) => {
  let categoryId = req.params.id;
  let sql = `SELECT DISTINCT category
            FROM q_quotes
            WHERE category = ?`;
  let [categoryRows] = await pool.query(sql, [categoryId]);
  res.send(categoryRows)
});

app.get("/dbTest", async(req, res) => {
   try {
        const [rows] = await pool.query("SELECT CURDATE()");
        res.send(rows);
    } catch (err) {
        console.error("Database error:", err);
        res.status(500).send("Database error");
    }
});//dbTest

app.listen(3000, ()=>{
    console.log("Express server running")
})