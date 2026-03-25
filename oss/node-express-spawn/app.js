"use strict";

const {spawn} = require('child_process');
const express = require('express');
const app = express();

const {PORT = 3000} = process.env;

const ALLOWED_COMMANDS = ['echo', 'ping', 'whoami', 'date'];
app.get('/dir/*', function (req, res) {
  spawnPgm('ls', ['-lh', req.path.split('/dir')[1]], (code, output) => {
    res.set('Content-Type', 'text/plain');
    res.send(output);
  });
});

app.get('/cmd/*', function (req, res) {
  const pgm = req.path.split('/cmd/')[1];
  if (!ALLOWED_COMMANDS.includes(pgm)) {
    res.status(403).set('Content-Type', 'text/plain');
    return res.send('Error: Command not allowed.');
  }
  const args = req.query.args ? req.query.args.split(',') : [];
  //
  spawnPgm(pgm, args, (code, output) => {
    res.set('Content-Type', 'text/plain');
    res.send(output);
  });
});

function spawnPgm(pgm, args, done) {
  const run = spawn(pgm, args);

  let output = '';
  run.stdout.on('data', (data) => {
    output += data;
  });

  run.stderr.on('data', (data) => {
    output += data;
  });

  run.on('close', (code) => {
    done(code, output);
  });
}

app.listen(PORT);
