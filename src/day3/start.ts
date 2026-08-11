import { server } from "./index.js";

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`Day 3 REST Server running at http://localhost:${PORT}`);
});
