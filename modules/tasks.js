const express = require('express');
const router = express.Router();
const pug = require('pug');
const db = require('./db');
var moment = require('moment');
const session = require('express-session');

router.get('/', loginCheck, (req, res) => {

    db.query(`SELECT * FROM tasks WHERE userId=?`, [req.session.user.id], (err, results) => {

        if (err){
            console.log(err);
            req.session.error = 'Adatbázis hiba!';
            req.session.severity = 'danger';
            return res.redirect('/tasks');  
        }
        Opentasks=[]
        Closedtasks=[]

        results.forEach(item => {
            item.start = moment(item.start).format('YYYY-MM-DD');
            item.end = moment(item.end).format('YYYY-MM-DD');
            if(item.status){
                Opentasks.push(item)
            }
            else{
                Closedtasks.push(item);
            }
        });

        pug.renderFile('./views/tasks.pug', { session: req.session, results }, (err, html) => {
            if (err) {
                console.log(err);
                return
            }
            req.session.error = '';
            req.session.body = null;
            res.send(html);
        });

    });
   
});

//Módosítás blabla
router.get('/edit/:id', loginCheck, (req, res) => {
    const id = req.params.id;

    db.query(`SELECT * FROM tasks WHERE id=?`, [id], (err, results) => {
        if (err){
            console.log(err);
            req.session.error = 'Adatbázis hiba!';
            req.session.severity = 'danger';
            return res.redirect('/tasks');  
        }

        if (results.length === 0){
            req.session.error = 'Nincs ilyen feladat!';
            req.session.severity = 'warning';
            return res.redirect('/tasks');
        }

        const data = results[0];

        data.start = moment(data.start).format('YYYY-MM-DD');
        data.end = moment(data.end).format('YYYY-MM-DD');

        pug.renderFile('./views/taskedit.pug', { 
            session: req.session, 
            id,
            data
        }, (err, html) => {
            if (err) {
                console.log(err);
                return;
            }
            req.session.severity = ''
            req.session.error = '';
            req.session.body = null;
            res.send(html);
        });
    });
});
router.post('/edit/:id', (req, res) => {
    const id = req.params.id;

    let { title, description, start, end } = req.body;

    req.session.body = req.body;

   
    if (!title || !start || !end) {
        req.session.severity = 'danger';
        req.session.error = 'Nem adtál meg minden kötelező adatot!';
        return res.redirect('/tasks/edit/' + id);
    }

   
    const today = moment().format('YYYY-MM-DD');
    start = moment(start).format('YYYY-MM-DD');
    end = moment(end).format('YYYY-MM-DD');

    
    if (start > end) {
        req.session.severity = 'danger';
        req.session.error = 'Nem lehet a feladat kezdete később, mint a vége';
        return res.redirect('/tasks/edit/' + id);
    }

    if (start < today) {
        req.session.severity = 'danger';
        req.session.error = 'Nem lehet a feladat kezdete a múltban';
        return res.redirect('/tasks/edit/' + id);
    }

   
    db.query(
        'UPDATE tasks SET title=?, description=?, start=?, end=? WHERE id=?',
        [title, description, start, end, id],
        (err, result) => {
            if (err) {
                req.session.error = 'Hiba történt mentésnél!';
                req.session.severity = 'danger';
                return res.redirect('/tasks/edit/' + id);
            }
            req.session.severity = 'success';
            req.session.error = 'Sikeres módosítás!';
            res.redirect('/tasks');
        }
    );
});

//Feladat törlése
router.get('/delete/:id', (req, res) => {
    const id = req.params.id;

    db.query(`SELECT * FROM tasks WHERE id=?`, [id], (err, results) => {
        if (err){
            console.log(err);
            req.session.error = 'Adatbázis hiba!';
            req.session.severity = 'danger';
            return res.redirect('/tasks');  
        }

        if (results.length === 0){
            req.session.error = 'Nincs ilyen feladat!';
            req.session.severity = 'warning';
            return res.redirect('/tasks');
        }

        const data = results[0];

        data.start = moment(data.start).format('YYYY-MM-DD');
        data.end = moment(data.end).format('YYYY-MM-DD');

        pug.renderFile('./views/taskdelete.pug', { 
            session: req.session, 
            id,
            data
        }, (err, html) => {
            if (err) {
                console.log(err);
                return;
            }
            req.session.severity = ''
            req.session.error = '';
            req.session.body = null;
            res.send(html);
        });
    });
});
router.post('/delete/:id', (req, res) => {
    const id = req.params.id;

    db.query('DELETE FROM tasks WHERE id=?', [id], (err, result) => {
        if (err) {
            req.session.error = 'Hiba történt törlésnél!'
            req.session.severity = 'danger'
            return res.redirect('/');
        }
         req.session.error = 'Sikeres törlés!'
        req.session.severity = 'success'
        res.redirect('/tasks');
    });
});
//új task
router.get('/new', loginCheck, (req, res) =>{
    pug.renderFile(
        './views/tasknew.pug',
        { session: req.session},  
        (err, html) => {
            if (err) {
                res.status(500).send('Error rendering page: ' + err);
                req.session.severity = ''
                req.session.error = '';
            } else {
                req.session.severity = ''
                req.session.error = '';
                res.send(html);
            }
        }
    );
})
router.post('/new', loginCheck, (req, res) =>{
   let {title, description, start, end} = req.body
    
    
    if(!title || !start || !end){
    
        req.session.severity ='danger'
        req.session.error = 'Nem adtál meg minden kötelező adatot!'
        res.redirect('/tasks/new')
        return
   }
   today = moment(new Date()).format('YYYY-MM-DD')
    start = moment(start).format('YYYY-MM-DD') || ''
    end = moment(end).format('YYYY-MM-DD') || ''
    req.session.body= req.body
   if(start.localeCompare(end)>0){
    
    req.session.severity ='danger'
    req.session.error = 'Nem lehet a feladat kezdete késöbb, mint a vége'
   
    res.redirect('/tasks/new')
    return
   }
   if(start.localeCompare(today) <0){
    
    req.session.severity ='danger'
    req.session.error = 'Nem lehet a feladat kezdete a múltban'
   
    res.redirect('/tasks/new')
    return
   }
   db.query('INSERT INTO tasks (title, userid, description, start, end) VALUES (?, ?, ?, ?, ?)', [title,req.session.user.id, description, start, end], (err, result) => {
    if (err) {
        req.session.error = 'Hiba történt mentésnél!'
        req.session.severity = 'danger'
        return res.redirect('tasks/new')
    }
    req.session.error = 'Sikeres felvétel!'
    req.session.severity = 'success'
    res.redirect('/tasks');
});
})

//task status állítás
router.get('/ready/:id', loginCheck, (req, res) =>{
    const id = req.params.id;

    db.query(`SELECT * FROM tasks WHERE id=?`, [id], (err, results) => {
        if (err){
            console.log(err);
            req.session.error = 'Adatbázis hiba!';
            req.session.severity = 'danger';
            return res.redirect('/tasks');  
        }

        if (results.length === 0){
            req.session.error = 'Nincs ilyen feladat!';
            req.session.severity = 'warning';
            return res.redirect('/tasks');
        }

        const data = results[0];

        data.start = moment(data.start).format('YYYY-MM-DD');
        data.end = moment(data.end).format('YYYY-MM-DD');

        pug.renderFile('./views/taskready.pug', { 
            session: req.session, 
            id,
            data
        }, (err, html) => {
            if (err) {
                console.log(err);
                return;
            }
            req.session.severity = ''
            req.session.error = '';
            req.session.body = null;
            res.send(html);
        });
    });
})
router.post('/ready/:id', loginCheck, (req, res) =>{
    let id = req.params.id
    db.query('UPDATE tasks SET status = not status WHERE id=?',[id], (err,result)=>{
        if (err) {
            req.session.error = 'Hiba történt mentésnél!'
            req.session.severity = 'danger'
            return res.redirect('tasks/ready/'+id)
        }
        req.session.error = 'Sikeres felvétel!'
        req.session.severity = 'success'
        res.redirect('/tasks');  
    })
})

router.get('/calendar', loginCheck, (req, res) => {

    let calEvents = [];

    db.query(`SELECT * FROM tasks WHERE userId=?`, [req.session.user.id], (err, results) => {

        if (err){
            console.log(err);
            req.session.error = 'Adatbázis hiba!';
            req.session.severity = 'danger';
            return res.redirect('/tasks');  
        }
    
        results.forEach(item => {
            calEvents.push({
                    title   : item.title,
                    start   : moment(item.start).format('YYYY-MM-DD'),
                    end     : moment(item.end).format('YYYY-MM-DD'),
                    backgroundColor: item.status ? '#198754' : '#0d6efd',
                    borderColor: item.status ? '#198754' : '#0d6efd',
                    textColor: '#ffffff'

            });
        });
        
        pug.renderFile('./views/calendar.pug', { session: req.session, calEvents }, (err, html) => {
            if (err) {
                console.log(err);
                return
            }
            req.session.error = '';
            req.session.body = null;
            res.send(html);
        });

    });


   

});
//statisztika
router.get('/statistics', loginCheck, (req, res) => {

   db.query('Select * FROM statistics WHERE uid =?',[req.session.user.id],(err, results)=>{
    if (err){
        console.log(err);
        req.session.error = 'Adatbázis hiba!';
        req.session.severity = 'danger';
        return res.redirect('/tasks');  
    }
    pug.renderFile('./views/statistics.pug', { session: req.session, data:results[0] }, (err, html) => {
        if (err) {
            console.log(err);
            return
        }
        req.session.error = '';
        req.session.body = null;
        res.send(html);
    });

   })

});
function loginCheck(req, res, next){
    if (req.session.user){
        return next();
    }
    return res.redirect('/users/login');
}

module.exports = router;