import { detectConcordiumProvider } from "@concordium/browser-wallet-api-helpers";
import {
  AccountTransactionType,
  CcdAmount,
  ContractAddress,
  Energy,
  Parameter,
  ReceiveName,
} from "@concordium/web-sdk";

const EXPECTED_ACCOUNT = "4RNVhxZyU8PNuDWbpHFVYdAgWUSgbSqAQuwZkj4oSgtypxS5kB";
const PARAM_HEX =
  "08bb06000000000000016700000068747470733a2f2f7261772e67697468756275736572636f6e74656e742e636f6d2f6e616f6d693434382f6c697374792d6163636f756e7461626c652d666f72656361737465722f6d61696e2f6167656e742d636172642f6167656e742d636172642e6a736f6e01609e7801bc9cc430ad08ebbd9256104158cb87d5a33ce309b653ffe020bb6a31";

const $ = (id) => document.getElementById(id);
let provider = null;
let account = null;

async function connect() {
  try {
    provider = await detectConcordiumProvider();
    account = await provider.connect();
    if (!account) throw new Error("No account returned (connection rejected?)");
    $("account").textContent = account;
    $("accountWarn").style.display = account === EXPECTED_ACCOUNT ? "none" : "block";
    $("sendBtn").disabled = account !== EXPECTED_ACCOUNT;
    $("status").textContent = "Wallet connected.";
  } catch (e) {
    $("status").textContent = "Connect failed: " + (e && e.message ? e.message : e);
  }
}

async function send() {
  try {
    $("sendBtn").disabled = true;
    $("status").textContent = "Waiting for wallet approval…";
    const payload = {
      amount: CcdAmount.fromMicroCcd(0n),
      address: ContractAddress.create(12802n, 0n),
      receiveName: ReceiveName.fromString("CIS-8004.setAgentURI"),
      maxContractExecutionEnergy: Energy.create(30000n),
    };
    const parameter = Parameter.fromHexString(PARAM_HEX);
    const txHash = await provider.sendTransaction(
      account,
      AccountTransactionType.Update,
      payload,
      parameter
    );
    $("status").textContent = "Submitted! Transaction hash:";
    $("txhash").textContent = txHash;
    $("txlink").href = "https://testnet.ccdscan.io/transactions/" + txHash;
    $("txlink").style.display = "inline";
  } catch (e) {
    $("status").textContent = "Failed / rejected: " + (e && e.message ? e.message : e);
    $("sendBtn").disabled = false;
  }
}

$("connectBtn").addEventListener("click", connect);
$("sendBtn").addEventListener("click", send);
