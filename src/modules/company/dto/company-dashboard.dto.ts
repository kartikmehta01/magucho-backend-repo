import { AutoMap } from '@automapper/classes';

export enum CompanyDashboardLabels {
  bookingsCount = 'Bookings Count',
  totalBookingAmount = 'Total Booking Amount',
  experiencesCount = 'Experiences Count',
  trainingsCount = 'Trainings Count',
  issuesCount = 'Issues Count',
  usersCount = 'Users Count',
  companiesCount = 'Approved Companies Count',
}

export class CompanyDashboard {
  @AutoMap()
  label: CompanyDashboardLabels;

  @AutoMap()
  value: number;
}

export class CompanyDashboardDto {
  @AutoMap()
  dashboard: CompanyDashboard[];
}
