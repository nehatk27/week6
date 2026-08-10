import { addTask, listTasks, completeTask, deleteTask } from "./taskService";

async function main() {
  const [command, ...args] = process.argv.slice(2);

  try {
    switch (command) {
      case "add": {
        const title = args[0];
        if (!title) {
          console.log("Error: Please provide a task title.");
          process.exit(1);
        }
        const newTask = await addTask(title);
        console.log(`Task added successfully, ID: ${newTask.id}`);
        break;
      }

      case "list": {
        const filter = args[0] || "all";
        if (
          filter === "completed" ||
          filter === "pending" ||
          filter === "all"
        ) {
          const tasks = await listTasks(filter);
          console.log(tasks);
        }
        break;
      }

      case "complete": {
        const id = parseInt(args[0], 10);
        if (isNaN(id)) {
          console.log("Error: Please provide a valid numeric task ID");
          process.exit(1);
        }

        await completeTask(id);
        console.log(`Task with ID: ${id} is completed`);
        break;
      }

      case "delete": {
        const id = parseInt(args[0], 10);
        if (isNaN(id)) {
          console.log("Error: Please provide a valid numeric task ID");
          process.exit(1);
        }
        await deleteTask(id);
        console.log(`Task with ID: ${id} is deleted`);
        break;
      }

      default:
        console.log("Available Commands:");
        console.log("add <title> - Create a new task");
        console.log("list [status] - List tasks (all, completed, pending)");
        console.log("complete <id> - Mark a task as completed");
        console.log("delete <id> - Remove a task");
    }
  } catch (e: any) {
    console.error(` Operation failed: ${e.message}`);
    process.exit(1);
  }
}

main();
