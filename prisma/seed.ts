import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const customers = [
    { name: "Pepsi Distribution", company: "Pepsi" },
    { name: "Berger Paints", company: "Berger" },
    { name: "Coca-Cola Beverages", company: "Coca-Cola" },
    { name: "Kodomtoli Traders", company: "Kodomtoli" },
    { name: "C&B Logistics", company: "C&B" },
  ];
  for (const customer of customers) {
    await prisma.customer.upsert({
      where: { id: customer.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") },
      update: customer,
      create: { id: customer.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), ...customer },
    });
  }

  const drivers = ["Abdul Karim", "Rahim Uddin", "Jamal Hossain", "Mizanur Rahman"];
  for (const name of drivers) {
    await prisma.driver.upsert({
      where: { id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-") },
      update: { name, active: true },
      create: { id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), name },
    });
  }

  const vehicles = ["ঢাকা মেট্রো-ট-১১-0064", "ঢাকা মেট্রো-ট-১৫-0095", "চট্টগ্রাম মেট্রো-ট-১১-0016", "চট্টগ্রাম মেট্রো-ট-৫১-0018"];
  for (const registration of vehicles) {
    await prisma.vehicle.upsert({ where: { registration }, update: {}, create: { registration } });
  }

  const routes = [
    ["Feni", 6800, 5000], ["Cumilla", 9200, 7000], ["Cox's Bazar", 12193, 9000],
    ["Rangamati", 7600, 5500], ["Dhaka", 34000, 27000], ["Khagrachari", 10750, 8000],
  ] as const;
  for (const [destination, customerRate, driverRate] of routes) {
    await prisma.routeRate.upsert({
      where: { id: `route-${destination.toLowerCase().replace(/[^a-z0-9]+/g, "-")}` },
      update: { customerRate, driverRate },
      create: {
        id: `route-${destination.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
        destination, customerRate, driverRate,
      },
    });
  }

  const companyIds = customers.map((customer) => customer.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"));
  const driverIds = drivers.map((name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-"));
  const vehicleRows = await prisma.vehicle.findMany({ select: { id: true } });
  const samples = [
    ["2024-02-12", "Feni", 6800, 5000, 5000, 0],
    ["2024-05-21", "Cumilla", 9200, 7000, 7000, 2200],
    ["2024-09-04", "Rangamati", 7600, 5500, 4500, 3100],
    ["2025-01-18", "Cox's Bazar", 12193, 9000, 9000, 3193],
    ["2025-04-05", "Khagrachari", 10750, 8000, 6800, 3950],
    ["2025-08-14", "Feni", 6800, 5000, 6000, 800],
    ["2026-02-09", "Dhaka", 34000, 27000, 17000, 17000],
    ["2026-06-22", "Cumilla", 9200, 7000, 9200, 0],
  ] as const;
  for (const [date, destination, fare, driverRate, advance, customerIndex] of samples) {
    const index = samples.findIndex((row) => row[0] === date && row[1] === destination);
    const tripId = `sample-trip-${date}-${destination.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
    await prisma.trip.upsert({
      where: { id: tripId },
      update: {},
      create: {
        id: tripId,
        tripDate: new Date(`${date}T00:00:00.000Z`),
        destination,
        customerFare: fare,
        driverRate,
        advancePaid: advance,
        customerId: companyIds[index % companyIds.length],
        driverId: driverIds[index % driverIds.length],
        vehicleId: vehicleRows[index % vehicleRows.length]?.id,
        remarks: customerIndex === 0 ? "Sample record" : null,
      },
    });
  }
}

main()
  .then(async () => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
