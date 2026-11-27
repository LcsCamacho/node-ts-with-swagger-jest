//imports
import express from "express";
import cors from "cors";
import { router } from "./routes/router";
import logger from "morgan";
import { Telegraf } from "telegraf";
// import { channelPost } from "telegraf/filters";
//app
const app = express();

app.get("/docs", (req, res) => {
  res.sendFile(process.cwd() + "/index.html");
});
app.use(cors());
app.use(express.json());
app.use(router);
app.use(logger("dev"));

const startBot = async () => {
  const bot = new Telegraf(
    "7003527759:AAHPxr7D1etUbd1d-8zZg84RbM87rxR3wTw",
    {},
  );

  bot.launch();
  bot.catch(err => {
    console.log(err);
  });
  return bot;
};

const relaySignalMessage = async (
  bot: Telegraf,
  currentGroupId: string,
  msg: string,
) => {
  if (msg.includes("Confia")) return;

  const isEntrada = msg.includes("Aposte no");

  if (isEntrada) {
    const isRed = msg.includes("Vermelho");

    if (isRed) {
      const msgFormatada = `🎲 BAC BO AO VIVO 🎲
🔴 Aposte no Vermelho
🛡 Proteja o empate e jogue com estratégia

👇 Sala EXCLUSIVA disponível 👇

✨ <a href="https://brsuperbet.com/registro_631">[Cadastre-se agora] ✨</a>`;

      await bot.telegram.sendMessage(currentGroupId, msgFormatada, {
        parse_mode: "HTML",
      });
      return;
    }
    const msgFormatada = `🎲 BAC BO AO VIVO 🎲
🔵 Aposte no Azul
🛡 Proteja o empate e jogue com estratégia

👇 Sala EXCLUSIVA disponível 👇
✨ <a href="https://brsuperbet.com/registro_631">[Cadastre-se agora] ✨</a>`;
    await bot.telegram.sendMessage(currentGroupId, msgFormatada, {
      parse_mode: "HTML",
    });
    return;
  }

  if (msg.includes("primeirota")) {
    await bot.telegram.sendPhoto(currentGroupId, {
      source: "./win-primeira.png",
    });
    return;
  }
  if (msg.includes("Estamos")) {
    if (msg.includes("15")) {
      await bot.telegram.sendPhoto(currentGroupId, {
        source: "./win-15.png",
      });
      return;
    }

    if (msg.includes("20")) {
      await bot.telegram.sendPhoto(currentGroupId, {
        source: "./win-20.png",
      });
      return;
    }
  }

  await bot.telegram.sendMessage(currentGroupId, msg);
};

const runFakeSignalTests = async (bot: Telegraf, currentGroupId: string) => {
  const delay = (ms: number) =>
    new Promise(resolve => setTimeout(resolve, ms));

  const fakeSignals = [
    "[TESTE] Aposte no Vermelho — entrada falsa",
    "[TESTE] Aposte no Azul — entrada falsa",
    "[TESTE] primeirota",
    "[TESTE] Estamos com 15 greens",
    "[TESTE] Mensagem genérica repassada",
    "[TESTE] Confia — deve ser ignorada",
  ];

  console.log(`Enviando ${fakeSignals.length} sinais falsos para ${currentGroupId}...`);

  for (const msg of fakeSignals) {
    try {
      await relaySignalMessage(bot, currentGroupId, msg);
      console.log("Enviado:", msg);
    } catch (err) {
      console.log("Falha ao enviar:", msg, err);
    }
    await delay(2000);
  }

  console.log("Testes de envio concluídos.");
};

const startHandles = async (bot: Telegraf) => {
  console.log("start handles");
  // Enable graceful stop

  const grupoVipId = "-1002159435636";
  const grupoThalesId = "-1002126189447";
  const grupoTesteId = "-1003751876839";

  // TESTE: destino dos envios falsos (volte para grupoVipId em produção)
  const currentGroupId = grupoTesteId;

  // Escuta do canal da casa (origem) — desativado para teste
  // bot.on(channelPost(), async ctx => {
  //   if (ctx.chat.id === Number(grupoThalesId)) {
  //     //@ts-ignore
  //     const msg = ctx.channelPost.text as string;
  //     await relaySignalMessage(bot, currentGroupId, msg);
  //   }
  // });

  await runFakeSignalTests(bot, currentGroupId);

  process.once("SIGINT", () => {
    server.close();
    console.log("Sever closed.");
    bot.stop("SIGINT");
  });
  process.once("SIGTERM", () => bot.stop("SIGTERM"));
};

const initServices = async () => {
  try {
    const bot = await startBot();
    startHandles(bot);
  } catch (error) {
    console.log(error);
    console.log("RETRY");
    setTimeout(() => {
      initServices();
    }, 60000);
  }
};

initServices();

const server = app.listen(3777, () => {
  console.log("Server running on port 3777");
});

process.on("SIGINT", () => {});
