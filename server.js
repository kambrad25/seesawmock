const { log, error } = console;

const express = require("express");
const app = express();

const fs = require("fs");
const dotenv = require("dotenv");
const mysql = require("mysql2");
const cors = require("cors");
;

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cors(
    {
        origin: 'http://localhost:8080'
    }
))

app.set("view engine", "ejs");


dotenv.config();

const mysqlConnection = mysql.createPool(
    {
        host: "127.0.0.1",
        user: "root",
        password: "",
        database: "products",
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit:0,
    }
)

// mysqlConnecti

mysqlConnection.getConnection((err) => {
    if (err) console.error(err);
    log ("MYSQL Connected")
})


function getProducts () {
    return new Promise(async (resolve, reject) => {
         await mysqlConnection.execute('SELECT * FROM product', (err, result) => {
            if (err) return reject("An error has occurred");
            return resolve(result);
        });
        // return resolve(rows); 
    })
}

async function Products () {
    let row = await getProducts();
    return row;
}



function home (req, res, next) {
    next();
}

app.get("/", home, async (req, res) => {
    let products = await Products();
    // log (products)
    let products_S = products.slice(0,2);
    log (products_S)

    return res.status(200).render("index", { products: products_S});
})


app.get("/search", async (req, res) => {
    const { q, cat, sort } = req.query;
    
    let page = parseInt(req.query.page) || 1;
    let limit = parseInt(req.query.limit) || 2;
    let skip = (page - 1) * limit;
    let end = skip + limit;
    
    let products = await Products();

    let total = Math.ceil(products.length / limit);
    let totalProducts = products.length;
    
    let new_products = [...products];

    if (q) {
        new_products = new_products.filter((u, idx) => u.product_name.toLowerCase().indexOf(q.toLowerCase()) != -1);
    }

    if (cat) {
        if (cat == "all") {
            new_products = new_products.map((u, idx) => u);
        }else {
            new_products = new_products.filter((u,idx) => u.product_category.toLowerCase().includes(cat.toLowerCase()));
        }
    }
    if (sort) {
        if (sort == "a-z") {
            new_products = new_products.sort((a, b) => a.product_name.localeCompare(b.product_name));
        };
        if (sort == "z-a") {
            new_products = new_products.sort((a, b) => b.product_name.localeCompare(a.product_name));
        };
        if (sort == "lowp") {
            new_products = new_products.sort((a, b) => a.product_price - b.product_price);
        };
        if (sort == "highp") {
            new_products = new_products.sort((a, b) => b.product_price - a.product_price);
        };
    }
    

    let data = [ { 
            posts: new_products.slice(skip, end), 
            pagination: { page, limit, end, total, totalProducts } 
    }   ]

    if (new_products.length > 0) {
        return res.status(200).json(data);
    } else {
        return res.status(404).json({ error: "no products found"})
    }
})

const port = process.env.port || 8080;
app.listen(port, () => run());




function listen (cb) {
    return (...args) => {
        cb(...args);
    }
}

let run = listen(() => log (`listening on port ${port}`));




let posts = new Promise(async(resolve, reject) => {
    let users = await fetch("https://jsonplaceholder.typicode.com/users", { headers: { "Content-Type": "application/json"} });
    if (users) return resolve(users.json());
    let newErr = new Error("Users Error");
    reject(newErr);
})

let User = async () =>{
    let post = await posts;
    return post;
}


let page = 1;
let limit = 4;
let skip = (page - 1) * limit;
let end = skip * limit;



async function getPost () {
    let posts = await User();
    let og_posts = [...posts];
    let url = new URL("/search", "http://localhost:8080");


    // log (og_posts.slice(0).slice(6))
    let page = 3;
    let limit = 4;
    let skip = (page - 1) * limit;
    let end = skip + limit;
    let total = Math.ceil(posts.length / limit);

    





    url.searchParams.set("page", page);
    url.searchParams.set("limit", limit);

    let getPage = url.searchParams.get("page");
    let getLimit = url.searchParams.get("limit");


    

    if (getPage) {
        if (getPage > 0) {
            posts = posts.slice(skip, end);
        } 
        // else {
        //     posts = posts.slice(skip, end)
        // }
    }

    
    // log ({ OG: og_posts, PAGINATION: posts});
    /*
        0-4 4-8

        page = 2;
        limit = 4;
        skip = (2 - 1) * 4 => 4;
        end = skip + limit; => 4 + 4 => 8;






        end = skip + limit; => 0 + 4 => 4, 2 + 4 => 6
        total = 10 => Math.ceil(8 / 4) => 2 <= number of links


        skip = (1 - 1) * 4 => 0 (2 - 1) * 4 => 4 (3 - 1) * 4 => 8
    */
}

getPost();