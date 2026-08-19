import { getHeader, parseMessage } from "../src/index";

const sample = `MSH|^~\\&|BE_SEND_APP|BE_SEND_FAC|BE_RECV_APP|BE_RECV_FAC|20260101120000||ADT^A01^ADT_A01|BEMSG00001|P|2.5.1
PID|1||TEST00001^^^BE^MR||PATIENT^TEST^A||19800101|U`;

const input = document.querySelector<HTMLTextAreaElement>("#input")!;
const out = document.querySelector<HTMLPreElement>("#out")!;
input.value = sample;

document.querySelector("#parse")?.addEventListener("click", () => {
  try {
    const message = parseMessage(input.value);
    out.textContent = JSON.stringify(getHeader(message), null, 2);
  } catch (error) {
    out.textContent = error instanceof Error ? error.message : String(error);
  }
});
