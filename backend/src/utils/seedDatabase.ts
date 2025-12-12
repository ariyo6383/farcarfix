import { VehicleIssue } from '../models';
import logger from './logger';

export const seedVehicleIssues = async () => {
  try {
    const count = await VehicleIssue.countDocuments();
    if (count > 0) {
      logger.info('Database already seeded with vehicle issues');
      return;
    }

    const issues = [
      {
        componentName: 'Engine',
        issueName: 'Coolant Leakage',
        causeDescription: 'Damaged radiator hose or loose clamp causing coolant to leak',
        severity: 'high',
        dangerAlert: true,
        safetyWarning: 'Do not open radiator cap when engine is hot. Risk of severe burns.',
        difficultyLevel: 'moderate',
        estimatedCost: { min: 50, max: 200, currency: 'USD' },
        requiredTools: ['Wrench set', 'Screwdriver', 'New hose/clamp', 'Coolant'],
        repairSteps: [
          {
            stepNo: 1,
            title: 'Let engine cool down',
            description: 'Wait at least 30 minutes after turning off the engine',
            estimatedTime: '30 minutes',
            tips: ['Never open radiator when hot', 'Check temperature gauge'],
          },
          {
            stepNo: 2,
            title: 'Locate the leak',
            description: 'Inspect radiator hoses and connections for visible leaks',
            estimatedTime: '10 minutes',
          },
          {
            stepNo: 3,
            title: 'Replace damaged hose',
            description: 'Remove clamps, replace hose, and secure with new clamps',
            estimatedTime: '20 minutes',
          },
          {
            stepNo: 4,
            title: 'Refill coolant',
            description: 'Add coolant mixture to proper level',
            estimatedTime: '10 minutes',
          },
        ],
        referenceImages: [],
      },
      {
        componentName: 'Tire',
        issueName: 'Flat Tire',
        causeDescription: 'Puncture or air leak causing tire deflation',
        severity: 'medium',
        dangerAlert: false,
        difficultyLevel: 'easy',
        estimatedCost: { min: 20, max: 100, currency: 'USD' },
        requiredTools: ['Jack', 'Lug wrench', 'Spare tire'],
        repairSteps: [
          {
            stepNo: 1,
            title: 'Park safely',
            description: 'Move to flat surface, engage parking brake',
            estimatedTime: '2 minutes',
          },
          {
            stepNo: 2,
            title: 'Loosen lug nuts',
            description: 'Loosen (but don\'t remove) lug nuts before jacking',
            estimatedTime: '3 minutes',
          },
          {
            stepNo: 3,
            title: 'Jack up vehicle',
            description: 'Position jack and raise vehicle until tire is off ground',
            estimatedTime: '5 minutes',
          },
          {
            stepNo: 4,
            title: 'Replace tire',
            description: 'Remove lug nuts, replace tire, tighten lug nuts',
            estimatedTime: '10 minutes',
          },
        ],
        referenceImages: [],
      },
      {
        componentName: 'Battery',
        issueName: 'Dead Battery',
        causeDescription: 'Battery discharged or failed, unable to start vehicle',
        severity: 'medium',
        dangerAlert: false,
        difficultyLevel: 'easy',
        estimatedCost: { min: 100, max: 200, currency: 'USD' },
        requiredTools: ['Jumper cables', 'Wrench', 'New battery (if needed)'],
        repairSteps: [
          {
            stepNo: 1,
            title: 'Position vehicles',
            description: 'Park working vehicle close enough for cables to reach',
            estimatedTime: '2 minutes',
          },
          {
            stepNo: 2,
            title: 'Connect cables',
            description: 'Red to positive, black to negative, follow proper order',
            estimatedTime: '3 minutes',
            tips: ['Red to dead positive first', 'Black to working negative last'],
          },
          {
            stepNo: 3,
            title: 'Start working vehicle',
            description: 'Let it run for 2-3 minutes',
            estimatedTime: '3 minutes',
          },
          {
            stepNo: 4,
            title: 'Start dead vehicle',
            description: 'Try starting, if successful let run for 5 minutes',
            estimatedTime: '5 minutes',
          },
        ],
        referenceImages: [],
      },
      {
        componentName: 'Brakes',
        issueName: 'Worn Brake Pads',
        causeDescription: 'Brake pads worn down causing reduced braking performance',
        severity: 'critical',
        dangerAlert: true,
        safetyWarning: 'Worn brakes are extremely dangerous. Drive carefully to nearest mechanic.',
        difficultyLevel: 'difficult',
        estimatedCost: { min: 150, max: 400, currency: 'USD' },
        requiredTools: ['Jack', 'Lug wrench', 'C-clamp', 'New brake pads'],
        repairSteps: [
          {
            stepNo: 1,
            title: 'Safety first',
            description: 'This repair requires expertise. Recommend professional service.',
            estimatedTime: 'N/A',
          },
        ],
        referenceImages: [],
      },
      {
        componentName: 'Engine',
        issueName: 'Overheating',
        causeDescription: 'Engine temperature exceeding normal range',
        severity: 'critical',
        dangerAlert: true,
        safetyWarning: 'Stop driving immediately. Continued operation can cause severe engine damage.',
        difficultyLevel: 'moderate',
        estimatedCost: { min: 100, max: 500, currency: 'USD' },
        requiredTools: ['Coolant', 'Wrench set'],
        repairSteps: [
          {
            stepNo: 1,
            title: 'Stop immediately',
            description: 'Pull over safely and turn off engine',
            estimatedTime: '1 minute',
          },
          {
            stepNo: 2,
            title: 'Wait for cooling',
            description: 'Wait at least 30 minutes before opening hood',
            estimatedTime: '30 minutes',
          },
          {
            stepNo: 3,
            title: 'Check coolant level',
            description: 'Inspect coolant reservoir level',
            estimatedTime: '5 minutes',
          },
          {
            stepNo: 4,
            title: 'Call for assistance',
            description: 'If coolant is low or leak detected, call mechanic',
            estimatedTime: 'N/A',
          },
        ],
        referenceImages: [],
      },
      {
        componentName: 'Electrical',
        issueName: 'Alternator Failure',
        causeDescription: 'Alternator not charging battery properly',
        severity: 'high',
        dangerAlert: false,
        difficultyLevel: 'expert',
        estimatedCost: { min: 300, max: 800, currency: 'USD' },
        requiredTools: ['Multimeter', 'Socket set', 'New alternator'],
        repairSteps: [
          {
            stepNo: 1,
            title: 'Diagnose issue',
            description: 'Test battery voltage with multimeter',
            estimatedTime: '10 minutes',
          },
          {
            stepNo: 2,
            title: 'Professional service recommended',
            description: 'Alternator replacement requires expertise',
            estimatedTime: 'N/A',
          },
        ],
        referenceImages: [],
      },
    ];

    await VehicleIssue.insertMany(issues);
    logger.info(`Seeded ${issues.length} vehicle issues`);
  } catch (error) {
    logger.error('Error seeding database:', error);
    throw error;
  }
};
