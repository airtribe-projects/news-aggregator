const app = require("./app");
const { port } = require("./src/config");

const server = app.listen(port, () => {
  console.log(`Server is listening on ${port}`);
});

server.on("error", (error) => {
  console.error("Server failed to start:", error);
  process.exit(1);
});
