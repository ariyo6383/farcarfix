import type { VehicleIssue, Mechanic, UserReport } from '@/types/database.types';

// Mock Vehicle Issues Database
export const vehicleIssuesDB: VehicleIssue[] = [
  {
    issue_id: 'iss_coolant_leak',
    component_name: 'Engine Coolant System',
    issue_name: 'Coolant Leak',
    cause_description: 'Coolant leaking from radiator, hoses, or reservoir',
    severity: 'high',
    danger_alert: true,
    estimated_time: '45-60 minutes',
    difficulty: 'moderate',
    repair_steps: [
      {
        step_no: 1,
        title: 'Safety First - Let Engine Cool',
        description: 'Turn off engine and wait 30 minutes.',
        estimated_time: '30 minutes',
        tips: ['Touch hood to check temperature']
      }
    ],
    reference_images: []
  },
  {
    issue_id: 'iss_brake_pad_wear',
    component_name: 'Brake System',
    issue_name: 'Worn Brake Pads',
    cause_description: 'Brake pads worn down causing reduced braking',
    severity: 'high',
    danger_alert: true,
    estimated_time: '60-90 minutes',
    difficulty: 'moderate',
    repair_steps: [
      {
        step_no: 1,
        title: 'Jack Up Vehicle',
        description: 'Use jack and jack stands safely.',
        estimated_time: '15 minutes'
      }
    ],
    reference_images: []
  },
  {
    issue_id: 'iss_battery_dead',
    component_name: 'Battery',
    issue_name: 'Dead Battery',
    cause_description: 'Battery discharged or failed',
    severity: 'medium',
    danger_alert: false,
    estimated_time: '15-30 minutes',
    difficulty: 'easy',
    repair_steps: [
      {
        step_no: 1,
        title: 'Get Jump Cables',
        description: 'You need another vehicle and cables.',
        estimated_time: '5 minutes'
      }
    ],
    reference_images: []
  },
  {
    issue_id: 'iss_flat_tire',
    component_name: 'Tires',
    issue_name: 'Flat Tire',
    cause_description: 'Tire punctured or deflated',
    severity: 'medium',
    danger_alert: false,
    estimated_time: '30-45 minutes',
    difficulty: 'easy',
    repair_steps: [
      {
        step_no: 1,
        title: 'Find Safe Location',
        description: 'Move to flat ground away from traffic.',
        estimated_time: '5 minutes'
      }
    ],
    reference_images: []
  }
];

export const searchIssuesByTerm = (searchTerm: string): VehicleIssue[] => {
  const term = searchTerm.toLowerCase();
  return vehicleIssuesDB.filter(issue =>
    issue.component_name.toLowerCase().includes(term) ||
    issue.issue_name.toLowerCase().includes(term) ||
    issue.cause_description.toLowerCase().includes(term)
  );
};
