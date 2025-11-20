// seedAll.js
const { exec } = require("child_process");

exec("node seedUsers.js", (err, stdout) => {
  if (err) return console.error(err);
  console.log(stdout);

  exec("node seedActivities.js", (err2, stdout2) => {
    if (err2) return console.error(err2);
    console.log(stdout2);
  });
});
