import { env } from "./config/env.js";
import { app } from "./app.js";

app.listen(env.PORT, (error) => {
  if (error) {
    console.error(`❌ Não foi possível ligar o servidor: ${error.message}`);
    process.exit(1);
  }

  console.log(`🌍 Servidor rodando em http://localhost:${env.PORT}`);
});
