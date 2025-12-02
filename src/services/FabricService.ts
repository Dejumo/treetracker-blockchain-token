export class FabricService {
  static async recordToken(token: any) {
    console.log("Simulating blockchain transaction...");
    return "mock-blockchain-tx-" + Date.now();
  }
}
