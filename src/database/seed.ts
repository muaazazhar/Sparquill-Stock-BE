import { config } from 'dotenv';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { getDatabaseOptions } from '../config/database.config';
import { Role } from '../Modules/role/entities/role.entity';
import { User } from '../Modules/user/entities/user.entity';
import { Organization } from '../Modules/organization/entities/organization.entity';
import { Department } from '../Modules/department/entities/department.entity';
import { Category } from '../Modules/category/entities/category.entity';
import { Item } from '../Modules/item/entities/item.entity';
import { Vendor } from '../Modules/vendor/entities/vendor.entity';
import { Complaint } from '../Modules/complaint/entities/complaint.entity';
import { Request } from '../Modules/request/entities/request.entity';
import { Photo } from '../Modules/photo/entities/photo.entity';
import { AccessRequest } from '../Modules/access-request/entities/access-request.entity';

config();

async function hashPassword(password: string) {
  const salt = await bcrypt.genSalt();
  return bcrypt.hash(password, salt);
}

async function seed() {
  const dataSource = new DataSource(
    getDatabaseOptions({
      entities: [
        Role,
        User,
        Organization,
        Department,
        Category,
        Item,
        Vendor,
        Complaint,
        Request,
        Photo,
        AccessRequest,
      ],
      synchronize: process.env.DB_SYNCHRONIZE === 'true',
    }),
  );

  await dataSource.initialize();
  console.log('Connected. Seeding Sparquill Stock database...');

  const roleRepo = dataSource.getRepository(Role);
  const userRepo = dataSource.getRepository(User);
  const orgRepo = dataSource.getRepository(Organization);
  const deptRepo = dataSource.getRepository(Department);
  const categoryRepo = dataSource.getRepository(Category);
  const itemRepo = dataSource.getRepository(Item);
  const vendorRepo = dataSource.getRepository(Vendor);
  const complaintRepo = dataSource.getRepository(Complaint);
  const requestRepo = dataSource.getRepository(Request);
  const photoRepo = dataSource.getRepository(Photo);

  const roleNames = ['superadmin', 'admin', 'employee'];
  const roles: Record<string, Role> = {};
  for (const name of roleNames) {
    let role = await roleRepo.findOne({ where: { role: name } });
    if (!role) {
      role = await roleRepo.save(roleRepo.create({ role: name }));
    }
    roles[name] = role;
  }

  const adminEmail = (
    process.env.ADMIN_EMAIL || 'admin@stock.sparquill.com'
  ).toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'StockAdmin1!';
  const adminName = process.env.ADMIN_NAME || 'Sparquill Stock Admin';
  const adminRoleName =
    process.env.ADMIN_ROLE === 'admin' ? 'admin' : 'superadmin';

  let platformAdmin = await userRepo.findOne({
    where: { email: adminEmail },
    relations: ['role'],
  });

  if (!platformAdmin) {
    platformAdmin = await userRepo.save(
      userRepo.create({
        name: adminName,
        email: adminEmail,
        privateEmail: adminEmail,
        contactNo: '+1-415-555-0100',
        isDemo: true,
          password: await hashPassword(adminPassword),
        designation: 'Platform Administrator',
        education: 'MBA, Operations',
        companyExperience: '8 years',
        totalExperience: '12 years',
        role: roles[adminRoleName],
      }),
    );
    console.log(`Created administrator: ${adminEmail}`);
  } else {
    console.log(`Administrator already exists: ${adminEmail}`);
  }

  const existingOrgs = await orgRepo.count();
  if (existingOrgs > 0) {
    console.log('Demo data already present. Skipping organization seed.');
    await dataSource.destroy();
    return;
  }

  const monthsAgo = (months: number, day = 12) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - months);
    date.setDate(Math.min(day, 28));
    date.setHours(10, 0, 0, 0);
    return date;
  };

  // Uneven monthly spread so charts are not flat (1 per month).
  // Approximate mix: 5mo→3, 4mo→2, 3mo→1, 2mo→4, 1mo→2, 0mo→3
  const orgsData = [
    {
      name: 'Northwind Logistics',
      email: 'ops@northwind-logistics.com',
      bio: 'Regional freight and warehouse operations across the Pacific Northwest.',
      address: '1200 Harbor Ave',
      country: 'United States',
      city: 'Seattle',
      zip: '98121',
      representativeName: 'Maya Chen',
      representativeContactNo: '+1-206-555-0142',
      created_at: monthsAgo(5, 4),
    },
    {
      name: 'Cascade Fleet Services',
      email: 'hello@cascadefleet.com',
      bio: 'Last-mile delivery fleet maintenance and spare-parts inventory.',
      address: '88 Dockside Way',
      country: 'United States',
      city: 'Portland',
      zip: '97209',
      representativeName: 'Owen Blake',
      representativeContactNo: '+1-503-555-0188',
      created_at: monthsAgo(5, 18),
    },
    {
      name: 'Pacific Cold Chain',
      email: 'ops@pacificcold.io',
      bio: 'Temperature-controlled warehouse assets for grocery distributors.',
      address: '410 Frost Lane',
      country: 'United States',
      city: 'Tacoma',
      zip: '98421',
      representativeName: 'Hana Kim',
      representativeContactNo: '+1-253-555-0119',
      created_at: monthsAgo(5, 26),
    },
    {
      name: 'Horizon Medical Supply',
      email: 'procurement@horizonmed.com',
      bio: 'Hospital equipment procurement and asset lifecycle management.',
      address: '88 Market Street',
      country: 'United States',
      city: 'San Francisco',
      zip: '94105',
      representativeName: 'Daniel Okonkwo',
      representativeContactNo: '+1-415-555-0198',
      created_at: monthsAgo(4, 7),
    },
    {
      name: 'Bay Clinical Assets',
      email: 'assets@bayclinical.org',
      bio: 'Clinical device tracking for outpatient surgery centers.',
      address: '19 Embarcadero',
      country: 'United States',
      city: 'Oakland',
      zip: '94607',
      representativeName: 'Grace Liu',
      representativeContactNo: '+1-510-555-0164',
      created_at: monthsAgo(4, 21),
    },
    {
      name: 'Apex Manufacturing Co',
      email: 'assets@apexmfg.io',
      bio: 'Industrial tooling and plant equipment tracking for three US factories.',
      address: '450 Industrial Blvd',
      country: 'United States',
      city: 'Austin',
      zip: '78745',
      representativeName: 'Priya Nair',
      representativeContactNo: '+1-512-555-0177',
      created_at: monthsAgo(3, 14),
    },
    {
      name: 'BluePeak Retail Group',
      email: 'inventory@bluepeak.store',
      bio: 'Multi-store retail inventory and vendor coordination platform.',
      address: '220 Lakeshore Drive',
      country: 'Canada',
      city: 'Toronto',
      zip: 'M5V 2T6',
      representativeName: 'James Whitfield',
      representativeContactNo: '+1-416-555-0133',
      created_at: monthsAgo(2, 3),
    },
    {
      name: 'Maple Merchandising Ltd',
      email: 'ops@maplemerch.ca',
      bio: 'Seasonal merchandise allocation across Canadian retail outlets.',
      address: '77 Queen Street West',
      country: 'Canada',
      city: 'Ottawa',
      zip: 'K1P 5W1',
      representativeName: 'Chloe Martin',
      representativeContactNo: '+1-613-555-0190',
      created_at: monthsAgo(2, 11),
    },
    {
      name: 'Urban Shelf Co',
      email: 'stock@urbanshelf.com',
      bio: 'Pop-up retail fixture and POS hardware inventory.',
      address: '901 Spadina Ave',
      country: 'Canada',
      city: 'Mississauga',
      zip: 'L5B 2C9',
      representativeName: 'Marcus Reed',
      representativeContactNo: '+1-905-555-0127',
      created_at: monthsAgo(2, 19),
    },
    {
      name: 'Northern Lights Grocery',
      email: 'assets@nlgrocery.ca',
      bio: 'Grocery chain cold-storage and handheld scanner fleet.',
      address: '55 Prairie Road',
      country: 'Canada',
      city: 'Winnipeg',
      zip: 'R3C 0A1',
      representativeName: 'Isla Berger',
      representativeContactNo: '+1-204-555-0155',
      created_at: monthsAgo(2, 27),
    },
    {
      name: 'Summit Education Trust',
      email: 'facilities@summit.edu',
      bio: 'Campus facilities and classroom technology asset management.',
      address: '15 University Way',
      country: 'United Kingdom',
      city: 'Manchester',
      zip: 'M13 9PL',
      representativeName: 'Elena Rossi',
      representativeContactNo: '+44-161-555-0120',
      created_at: monthsAgo(1, 8),
    },
    {
      name: 'Riverside Academy Group',
      email: 'it@riverside.ac.uk',
      bio: 'K-12 classroom devices and lab equipment tracking.',
      address: '3 Canal Street',
      country: 'United Kingdom',
      city: 'Birmingham',
      zip: 'B1 1BB',
      representativeName: 'Tom Hughes',
      representativeContactNo: '+44-121-555-0144',
      created_at: monthsAgo(1, 22),
    },
    {
      name: 'GreenField Agriculture',
      email: 'fleet@greenfield.ag',
      bio: 'Farm equipment and irrigation asset management.',
      address: '600 County Road 12',
      country: 'United States',
      city: 'Boise',
      zip: '83702',
      representativeName: 'Rachel Torres',
      representativeContactNo: '+1-208-555-0181',
      created_at: monthsAgo(0, 5),
    },
    {
      name: 'Atlas Construction Partners',
      email: 'tools@atlascp.com',
      bio: 'Jobsite tool cribs and heavy equipment check-out tracking.',
      address: '1800 Steel Yard',
      country: 'United States',
      city: 'Denver',
      zip: '80202',
      representativeName: 'Victor Alvarez',
      representativeContactNo: '+1-303-555-0172',
      created_at: monthsAgo(0, 14),
    },
    {
      name: 'Lumen Hospitality Group',
      email: 'assets@lumenhotels.com',
      bio: 'Hotel FF&E inventory across boutique properties.',
      address: '42 Harborfront',
      country: 'United States',
      city: 'Miami',
      zip: '33131',
      representativeName: 'Nadia Farouk',
      representativeContactNo: '+1-305-555-0199',
      created_at: monthsAgo(0, 23),
    },
  ];

  const organizations: Organization[] = [];
  for (const org of orgsData) {
    const photo = await photoRepo.save(
      photoRepo.create({
        image: `https://ui-avatars.com/api/?name=${encodeURIComponent(
          org.name,
        )}&background=0F766E&color=fff`,
      }),
    );
    organizations.push(await orgRepo.save(orgRepo.create({ ...org, photo })));
  }

  const primaryOrg = organizations[0];

  // Multiple admins some months; some orgs get 2 admins.
  // Mix: 5mo→3, 4mo→2, 3mo→1, 2mo→4, 1mo→2, 0mo→3
  const adminsSeed = [
    {
      name: 'Maya Chen',
      email: 'maya.chen@northwind-logistics.com',
      org: organizations[0],
      contactNo: '+1-206-555-0142',
      designation: 'Operations Director',
      created_at: monthsAgo(5, 5),
    },
    {
      name: 'Owen Blake',
      email: 'owen.blake@cascadefleet.com',
      org: organizations[1],
      contactNo: '+1-503-555-0188',
      designation: 'Fleet Director',
      created_at: monthsAgo(5, 16),
    },
    {
      name: 'Hana Kim',
      email: 'hana.kim@pacificcold.io',
      org: organizations[2],
      contactNo: '+1-253-555-0119',
      designation: 'Cold Chain Manager',
      created_at: monthsAgo(5, 27),
    },
    {
      name: 'Daniel Okonkwo',
      email: 'daniel.okonkwo@horizonmed.com',
      org: organizations[3],
      contactNo: '+1-415-555-0198',
      designation: 'Procurement Lead',
      created_at: monthsAgo(4, 6),
    },
    {
      name: 'Grace Liu',
      email: 'grace.liu@bayclinical.org',
      org: organizations[4],
      contactNo: '+1-510-555-0164',
      designation: 'Clinical Assets Lead',
      created_at: monthsAgo(4, 20),
    },
    {
      name: 'Priya Nair',
      email: 'priya.nair@apexmfg.io',
      org: organizations[5],
      contactNo: '+1-512-555-0177',
      designation: 'Plant Asset Manager',
      created_at: monthsAgo(3, 12),
    },
    {
      name: 'James Whitfield',
      email: 'james.whitfield@bluepeak.store',
      org: organizations[6],
      contactNo: '+1-416-555-0133',
      designation: 'Inventory Director',
      created_at: monthsAgo(2, 4),
    },
    {
      name: 'Chloe Martin',
      email: 'chloe.martin@maplemerch.ca',
      org: organizations[7],
      contactNo: '+1-613-555-0190',
      designation: 'Merchandising Ops Lead',
      created_at: monthsAgo(2, 10),
    },
    {
      name: 'Marcus Reed',
      email: 'marcus.reed@urbanshelf.com',
      org: organizations[8],
      contactNo: '+1-905-555-0127',
      designation: 'Store Ops Manager',
      created_at: monthsAgo(2, 18),
    },
    {
      name: 'Isla Berger',
      email: 'isla.berger@nlgrocery.ca',
      org: organizations[9],
      contactNo: '+1-204-555-0155',
      designation: 'Regional Inventory Lead',
      created_at: monthsAgo(2, 25),
    },
    {
      name: 'Elena Rossi',
      email: 'elena.rossi@summit.edu',
      org: organizations[10],
      contactNo: '+44-161-555-0120',
      designation: 'Facilities Director',
      created_at: monthsAgo(1, 9),
    },
    {
      name: 'Tom Hughes',
      email: 'tom.hughes@riverside.ac.uk',
      org: organizations[11],
      contactNo: '+44-121-555-0144',
      designation: 'IT Asset Manager',
      created_at: monthsAgo(1, 21),
    },
    {
      name: 'Rachel Torres',
      email: 'rachel.torres@greenfield.ag',
      org: organizations[12],
      contactNo: '+1-208-555-0181',
      designation: 'Equipment Manager',
      created_at: monthsAgo(0, 6),
    },
    {
      name: 'Victor Alvarez',
      email: 'victor.alvarez@atlascp.com',
      org: organizations[13],
      contactNo: '+1-303-555-0172',
      designation: 'Tool Crib Director',
      created_at: monthsAgo(0, 13),
    },
    {
      name: 'Nadia Farouk',
      email: 'nadia.farouk@lumenhotels.com',
      org: organizations[14],
      contactNo: '+1-305-555-0199',
      designation: 'Hospitality Assets Lead',
      created_at: monthsAgo(0, 22),
    },
    // Extra admins on larger orgs (same months already represented)
    {
      name: 'Sam Rivera',
      email: 'sam.rivera@northwind-logistics.com',
      org: organizations[0],
      contactNo: '+1-206-555-0143',
      designation: 'Warehouse Admin',
      created_at: monthsAgo(4, 28),
    },
    {
      name: 'Leah Brooks',
      email: 'leah.brooks@bluepeak.store',
      org: organizations[6],
      contactNo: '+1-416-555-0134',
      designation: 'Assistant Inventory Director',
      created_at: monthsAgo(1, 15),
    },
    {
      name: 'Kenji Sato',
      email: 'kenji.sato@apexmfg.io',
      org: organizations[5],
      contactNo: '+1-512-555-0178',
      designation: 'Plant Admin',
      created_at: monthsAgo(0, 9),
    },
  ];

  const admins: User[] = [];
  for (const admin of adminsSeed) {
    const photo = await photoRepo.save(
      photoRepo.create({
        image: `https://ui-avatars.com/api/?name=${encodeURIComponent(
          admin.name,
        )}&background=0369A1&color=fff`,
      }),
    );
    admins.push(
      await userRepo.save(
        userRepo.create({
          name: admin.name,
          email: admin.email,
          privateEmail: admin.email,
          contactNo: admin.contactNo,
          isDemo: true,
          password: await hashPassword('Password123!'),
          designation: admin.designation,
          education: 'BSc Business Administration',
          companyExperience: '5 years',
          totalExperience: '9 years',
          role: roles.admin,
          organization: admin.org,
          photo,
          created_at: admin.created_at,
        }),
      ),
    );
  }

  const departmentsData = [
    {
      name: 'Warehouse Operations',
      email: 'warehouse@northwind-logistics.com',
      contactNo: '+1-206-555-0201',
    },
    {
      name: 'Fleet Maintenance',
      email: 'fleet@northwind-logistics.com',
      contactNo: '+1-206-555-0202',
    },
    {
      name: 'IT & Infrastructure',
      email: 'it@northwind-logistics.com',
      contactNo: '+1-206-555-0203',
    },
    {
      name: 'Procurement',
      email: 'buy@northwind-logistics.com',
      contactNo: '+1-206-555-0204',
    },
  ];

  const departments: Department[] = [];
  for (const dept of departmentsData) {
    departments.push(
      await deptRepo.save(
        deptRepo.create({ ...dept, organization: primaryOrg }),
      ),
    );
  }

  const employeesSeed = [
    {
      name: 'Sofia Alvarez',
      email: 'sofia.alvarez@northwind-logistics.com',
      dept: departments[0],
      designation: 'Warehouse Supervisor',
    },
    {
      name: 'Noah Patel',
      email: 'noah.patel@northwind-logistics.com',
      dept: departments[0],
      designation: 'Inventory Analyst',
    },
    {
      name: 'Ava Thompson',
      email: 'ava.thompson@northwind-logistics.com',
      dept: departments[1],
      designation: 'Fleet Technician',
    },
    {
      name: 'Liam Brooks',
      email: 'liam.brooks@northwind-logistics.com',
      dept: departments[2],
      designation: 'Systems Engineer',
    },
    {
      name: 'Amelia Grant',
      email: 'amelia.grant@northwind-logistics.com',
      dept: departments[3],
      designation: 'Buyer',
    },
    {
      name: 'Ethan Cole',
      email: 'ethan.cole@northwind-logistics.com',
      dept: departments[2],
      designation: 'Helpdesk Specialist',
    },
  ];

  const employees: User[] = [];
  for (const emp of employeesSeed) {
    const photo = await photoRepo.save(
      photoRepo.create({
        image: `https://ui-avatars.com/api/?name=${encodeURIComponent(
          emp.name,
        )}&background=115E59&color=fff`,
      }),
    );
    employees.push(
      await userRepo.save(
        userRepo.create({
          name: emp.name,
          email: emp.email,
          privateEmail: emp.email,
          contactNo: '+1-206-555-03' + String(employees.length + 10),
          isDemo: true,
          password: await hashPassword('Password123!'),
          designation: emp.designation,
          education: 'Bachelors Degree',
          companyExperience: '3 years',
          totalExperience: '6 years',
          role: roles.employee,
          organization: primaryOrg,
          department: emp.dept,
          photo,
          created_at: monthsAgo(Math.floor(Math.random() * 4) + 1),
        }),
      ),
    );
  }

  const hardware = await categoryRepo.save(
    categoryRepo.create({
      name: 'Hardware',
      organization: primaryOrg,
      organizationId: primaryOrg.id,
      created_at: monthsAgo(5),
    }),
  );
  const software = await categoryRepo.save(
    categoryRepo.create({
      name: 'Software Licenses',
      organization: primaryOrg,
      organizationId: primaryOrg.id,
      created_at: monthsAgo(4),
    }),
  );
  const furniture = await categoryRepo.save(
    categoryRepo.create({
      name: 'Furniture',
      organization: primaryOrg,
      organizationId: primaryOrg.id,
      created_at: monthsAgo(3),
    }),
  );

  const laptops = await categoryRepo.save(
    categoryRepo.create({
      name: 'Laptops',
      parent: hardware,
      organization: primaryOrg,
      organizationId: primaryOrg.id,
      created_at: monthsAgo(5),
    }),
  );
  const scanners = await categoryRepo.save(
    categoryRepo.create({
      name: 'Barcode Scanners',
      parent: hardware,
      organization: primaryOrg,
      organizationId: primaryOrg.id,
      created_at: monthsAgo(4),
    }),
  );
  const desks = await categoryRepo.save(
    categoryRepo.create({
      name: 'Standing Desks',
      parent: furniture,
      organization: primaryOrg,
      organizationId: primaryOrg.id,
      created_at: monthsAgo(3),
    }),
  );

  const vendors = [
    await vendorRepo.save(
      vendorRepo.create({
        name: 'TechSource Direct',
        contactNo: '+1-800-555-4401',
        categories: [laptops, scanners],
        created_at: monthsAgo(5) as unknown as string,
      }),
    ),
    await vendorRepo.save(
      vendorRepo.create({
        name: 'OfficeForm Solutions',
        contactNo: '+1-800-555-4402',
        categories: [desks, furniture],
        created_at: monthsAgo(3) as unknown as string,
      }),
    ),
    await vendorRepo.save(
      vendorRepo.create({
        name: 'CloudSoft Licensing',
        contactNo: '+1-800-555-4403',
        categories: [software],
        created_at: monthsAgo(2) as unknown as string,
      }),
    ),
  ];

  const itemsSeed = [
    {
      name: 'Dell Latitude 5540',
      serialNo: 'DL-5540-1001',
      description: '14-inch business laptop for warehouse supervisors',
      price: 1299,
      category: laptops,
      vendor: vendors[0],
      assigned_to: employees[0],
      assigned_by: admins[0],
      assigned_date: '2025-11-12',
      faulty: false,
    },
    {
      name: 'Dell Latitude 5540',
      serialNo: 'DL-5540-1002',
      description: '14-inch business laptop for inventory analysts',
      price: 1299,
      category: laptops,
      vendor: vendors[0],
      assigned_to: employees[1],
      assigned_by: admins[0],
      assigned_date: '2025-12-03',
      faulty: false,
    },
    {
      name: 'Zebra DS2208 Scanner',
      serialNo: 'ZB-DS2208-2001',
      description: 'Handheld barcode scanner for inbound receiving',
      price: 189,
      category: scanners,
      vendor: vendors[0],
      assigned_to: employees[0],
      assigned_by: admins[0],
      assigned_date: '2026-01-18',
      faulty: false,
    },
    {
      name: 'Zebra DS2208 Scanner',
      serialNo: 'ZB-DS2208-2002',
      description: 'Handheld barcode scanner marked faulty after drop',
      price: 189,
      category: scanners,
      vendor: vendors[0],
      assigned_to: employees[2],
      assigned_by: admins[0],
      assigned_date: '2026-02-02',
      faulty: true,
    },
    {
      name: 'Uplift V2 Desk',
      serialNo: 'UF-V2-3001',
      description: 'Electric standing desk for IT workspace',
      price: 699,
      category: desks,
      vendor: vendors[1],
      assigned_to: employees[3],
      assigned_by: admins[0],
      assigned_date: '2025-10-22',
      faulty: false,
    },
    {
      name: 'Uplift V2 Desk',
      serialNo: 'UF-V2-3002',
      description: 'Electric standing desk available in storage',
      price: 699,
      category: desks,
      vendor: vendors[1],
      assigned_to: null,
      assigned_by: null,
      assigned_date: null,
      faulty: false,
    },
    {
      name: 'Microsoft 365 Business',
      serialNo: 'MS-365-4001',
      description: 'Annual Microsoft 365 seat for operations staff',
      price: 22,
      category: software,
      vendor: vendors[2],
      assigned_to: employees[4],
      assigned_by: admins[0],
      assigned_date: '2026-01-01',
      faulty: false,
    },
    {
      name: 'MacBook Pro 14',
      serialNo: 'MBP14-5001',
      description: 'Engineering laptop pending assignment',
      price: 1999,
      category: laptops,
      vendor: vendors[0],
      assigned_to: null,
      assigned_by: null,
      assigned_date: null,
      faulty: false,
    },
  ];

  const items: Item[] = [];
  for (const item of itemsSeed) {
    items.push(
      await itemRepo.save(
        itemRepo.create({
          name: item.name,
          serialNo: item.serialNo,
          description: item.description,
          price: item.price,
          currentPrice: item.price * 0.85,
          depriciatedPrice: item.price * 0.15,
          depreciationPercentage: '15%',
          category: item.category,
          vendor: item.vendor,
          assigned_to: item.assigned_to || undefined,
          assigned_by: item.assigned_by || undefined,
          assigned_date: item.assigned_date || undefined,
          faulty: item.faulty,
          created_at: monthsAgo(Math.floor(Math.random() * 5) + 1),
        }),
      ),
    );
  }

  // Employee complaints (visible to org admins).
  // Admin complaints (visible to superadmin lists/charts).
  const complaintsSeed = [
    // --- Employee complaints (Northwind) ---
    {
      title: 'Scanner not reading barcodes',
      description:
        'Zebra scanner ZB-DS2208-2002 fails to scan damaged labels on the receiving dock.',
      status: 'Pending',
      user: employees[2],
      created_at: monthsAgo(0, 4),
    },
    {
      title: 'Laptop battery drains quickly',
      description:
        'Dell Latitude DL-5540-1002 loses charge within two hours during inventory audits.',
      status: 'Pending',
      user: employees[1],
      created_at: monthsAgo(0, 11),
    },
    {
      title: 'Standing desk motor noise',
      description:
        'Uplift desk UF-V2-3001 makes grinding noise when adjusting height.',
      status: 'Resolved',
      user: employees[3],
      created_at: monthsAgo(1, 9),
    },
    {
      title: 'License activation failed',
      description:
        'Microsoft 365 seat MS-365-4001 failed to activate on Amelia Grant workstation.',
      status: 'Resolved',
      user: employees[4],
      created_at: monthsAgo(1, 18),
    },
    {
      title: 'Missing charging cable',
      description:
        'Laptop DL-5540-1001 was returned without the 65W charger after shift handover.',
      status: 'Pending',
      user: employees[0],
      created_at: monthsAgo(0, 20),
    },
    {
      title: 'Network drop in warehouse aisle B',
      description:
        'Intermittent Wi-Fi affecting handheld scanners during evening receiving.',
      status: 'Resolved',
      user: employees[5],
      created_at: monthsAgo(2, 7),
    },
    // --- Admin complaints (superadmin dashboard) ---
    {
      title: 'Platform SSO login failures',
      description:
        'Org admins cannot complete SSO handshake during morning shift change.',
      status: 'Pending',
      user: admins[0], // Maya Chen — Northwind
      created_at: monthsAgo(0, 3),
    },
    {
      title: 'Bulk CSV import timeout',
      description:
        'Importing 2k asset rows times out after 60s on Cascade Fleet tenant.',
      status: 'Pending',
      user: admins[1], // Owen Blake — Cascade Fleet
      created_at: monthsAgo(0, 12),
    },
    {
      title: 'Cold storage sensor sync lag',
      description:
        'Temperature probes report delayed readings into Pacific Cold Chain.',
      status: 'Resolved',
      user: admins[2], // Hana Kim — Pacific Cold Chain
      created_at: monthsAgo(0, 19),
    },
    {
      title: 'Vendor catalog missing SKUs',
      description:
        'Horizon Medical Supply vendor feed dropped 40 surgical tray SKUs.',
      status: 'Pending',
      user: admins[3], // Daniel Okonkwo — Horizon Medical
      created_at: monthsAgo(1, 5),
    },
    {
      title: 'Clinical asset barcode collisions',
      description:
        'Duplicate serials detected across Bay Clinical outpatient sites.',
      status: 'Resolved',
      user: admins[4], // Grace Liu — Bay Clinical
      created_at: monthsAgo(1, 14),
    },
    {
      title: 'Plant floor tablet offline mode broken',
      description:
        'Apex Manufacturing tablets cannot queue checkout events offline.',
      status: 'Pending',
      user: admins[5], // Priya Nair — Apex Manufacturing
      created_at: monthsAgo(1, 24),
    },
    {
      title: 'Store transfer approvals stuck',
      description:
        'BluePeak inter-store transfer requests remain Pending after approval.',
      status: 'Resolved',
      user: admins[6], // James Whitfield — BluePeak
      created_at: monthsAgo(2, 4),
    },
    {
      title: 'Seasonal planogram export blank',
      description:
        'Maple Merchandising planogram PDF export returns empty pages.',
      status: 'Pending',
      user: admins[7], // Chloe Martin — Maple Merch
      created_at: monthsAgo(2, 15),
    },
    {
      title: 'POS fixture inventory mismatch',
      description:
        'Urban Shelf Co physical counts differ from system by 18 fixtures.',
      status: 'Resolved',
      user: admins[8], // Marcus Reed — Urban Shelf
      created_at: monthsAgo(2, 22),
    },
    {
      title: 'Handheld scanner firmware rollback',
      description:
        'Northern Lights Grocery scanners bricked after failed OTA update.',
      status: 'Pending',
      user: admins[9], // Isla Berger — Northern Lights
      created_at: monthsAgo(3, 8),
    },
    {
      title: 'Campus projector booking conflicts',
      description:
        'Summit Education Trust double-books classroom projectors weekly.',
      status: 'Resolved',
      user: admins[10], // Elena Rossi — Summit Education
      created_at: monthsAgo(3, 19),
    },
    {
      title: 'Lab laptop loan queue overflow',
      description:
        'Riverside Academy loan queue shows negative available counts.',
      status: 'Pending',
      user: admins[11], // Tom Hughes — Riverside Academy
      created_at: monthsAgo(4, 6),
    },
    {
      title: 'Irrigation controller offline alerts',
      description:
        'GreenField Agriculture controllers spam false offline alerts nightly.',
      status: 'Resolved',
      user: admins[12], // Rachel Torres — GreenField
      created_at: monthsAgo(4, 17),
    },
    {
      title: 'Jobsite tool crib checkout delay',
      description:
        'Atlas Construction checkouts take 20+ seconds during peak hours.',
      status: 'Pending',
      user: admins[13], // Victor Alvarez — Atlas Construction
      created_at: monthsAgo(5, 9),
    },
    {
      title: 'Hotel FF&E depreciation report wrong',
      description:
        'Lumen Hospitality depreciation % shows 0 for recently added furniture.',
      status: 'Resolved',
      user: admins[14], // Nadia Farouk — Lumen Hospitality
      created_at: monthsAgo(5, 20),
    },
    {
      title: 'Northwind secondary admin cannot invite staff',
      description:
        'Sam Rivera invite flow returns 403 when adding warehouse employees.',
      status: 'Pending',
      user: admins[15], // Sam Rivera — Northwind
      created_at: monthsAgo(0, 25),
    },
    {
      title: 'BluePeak assistant cannot close returns',
      description:
        'Leah Brooks cannot mark faulty returns as Returned after approval.',
      status: 'Resolved',
      user: admins[16], // Leah Brooks — BluePeak
      created_at: monthsAgo(1, 27),
    },
    {
      title: 'Apex plant admin audit log empty',
      description:
        'Kenji Sato sees blank audit history for plant floor assignments.',
      status: 'Pending',
      user: admins[17], // Kenji Sato — Apex
      created_at: monthsAgo(2, 28),
    },
  ];

  for (const complaint of complaintsSeed) {
    await complaintRepo.save(
      complaintRepo.create({
        title: complaint.title,
        description: complaint.description,
        status: complaint.status,
        user: complaint.user,
        created_at: complaint.created_at as unknown as string,
      }),
    );
  }

  const requestsSeed = [
    {
      description: 'Need MacBook Pro for systems engineering workload',
      type: 'Acquire',
      status: 'Pending',
      returnStatus: '-',
      user: employees[3],
      item: items[7],
    },
    {
      description: 'Request spare standing desk for new hire onboarding',
      type: 'Acquire',
      status: 'Approved',
      returnStatus: '-',
      user: employees[5],
      item: items[5],
    },
    {
      description: 'Return faulty barcode scanner for replacement',
      type: 'Faulty',
      status: 'Pending',
      returnStatus: 'Pending',
      user: employees[2],
      item: items[3],
    },
    {
      description: 'Return damaged scanner packaging and accessories',
      type: 'Faulty',
      status: 'Approved',
      returnStatus: 'Returned',
      user: employees[2],
      item: items[3],
    },
    {
      description: 'Acquire additional Zebra scanner for outbound packing',
      type: 'Acquire',
      status: 'Pending',
      returnStatus: '-',
      user: employees[0],
      item: items[2],
    },
    {
      description: 'Request Microsoft 365 seat for temporary contractor',
      type: 'Acquire',
      status: 'Rejected',
      returnStatus: '-',
      user: employees[4],
      item: items[6],
    },
  ];

  for (const request of requestsSeed) {
    await requestRepo.save(
      requestRepo.create({
        description: request.description,
        type: request.type,
        status: request.status,
        returnStatus: request.returnStatus,
        user: request.user,
        item: request.item,
        createdAt: monthsAgo(Math.floor(Math.random() * 3)),
      }),
    );
  }

  // Keep platform admin unbound to an org when role is superadmin
  if (adminRoleName === 'superadmin' && !platformAdmin.organization) {
    // no-op; platform admin remains global
  }

  console.log('Seed complete.');
  console.log(`Organizations: ${organizations.length}`);
  console.log(`Admins: ${admins.length}`);
  console.log(`Employees: ${employees.length}`);
  console.log(`Items: ${items.length}`);
  console.log(`Complaints: ${complaintsSeed.length}`);
  console.log(`Requests: ${requestsSeed.length}`);
  console.log(`Platform login: ${adminEmail} / ${adminPassword}`);
  console.log('Org admin password for all seeded admins: Password123!');
  for (const admin of admins) {
    console.log(
      `  - ${admin.name} <${admin.email}> (${admin.organization?.name || 'n/a'})`,
    );
  }

  await dataSource.destroy();
}

seed().catch((error) => {
  console.error('Seed failed:', error);
  process.exit(1);
});
