// Look up one registration and print the main facts.
// Run: VARDIC_API_KEY=vd_test_... node examples/lookup.mjs "AB12 CDE"
import { VehicleData, VardicApiError } from '../index.js';

const reg = process.argv[2] ?? 'AB12CDE';
const api = new VehicleData(); // reads VARDIC_API_KEY

try {
  const { data } = await api.lookup(reg);
  console.log(`${data.make} ${data.model}, ${data.colour}, ${data.fuelType}`);
  console.log(`MOT expires ${data.mot.expiryDate} (${data.mot.daysUntilExpiry} days)`);
  console.log(`Tax ${data.tax.status}, due ${data.tax.dueDate}`);
  console.log(`ULEZ estimate: ${data.cleanAirZone?.result ?? 'unknown'}`);
} catch (e) {
  if (e instanceof VardicApiError && e.code === 'vehicle_not_found') {
    console.error(`No vehicle found for ${reg}`);
    process.exitCode = 1;
  } else {
    throw e;
  }
}
