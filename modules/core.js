const express = require('express');
const router = express.Router();
const pug = require('pug');
const db = require('./db');
const session = require('express-session');
const pool = require('./db');



router.get('/', (req, res) => {
    pug.renderFile('./views/index.pug', {session: req.session}, (err, html) => {
        if (err) {
            console.log('Error rendering PUG file:', err);
            res.status(500).send('Internal Server Error');
            return;
        }
        res.send(html);
    });
});
 

module.exports = router;