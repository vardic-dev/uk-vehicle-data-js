// Check several registrations at once and flag any with a mileage anomaly.
// Run: VARDIC_API_KEY=vd_test_... node examples/mileage-check.mjs AB12CDE TL12OLD
import { VehicleData } from '../index.js';

const regs = process.argv.slice(2);
if (regs.length === 0) regs.push('AB12CDE', 'TL12OLD');

const api = new VehicleData();
const out = await api.bulk(regs);

for (const item of out.data) {
  if (item.error) {
    console.log(`${item.registration}: ${item.error.code}`);
  } else if (item.data.mileage?.anomalyFound) {
    console.log(`${item.registration}: mileage anomaly`, JSON.stringify(item.data.mileage.anomalies));
  } else {
    console.log(`${item.registration}: mileage looks consistent`);
  }
}
