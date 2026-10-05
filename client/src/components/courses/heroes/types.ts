import type { TifCourse } from '../../../data/courses';

/** Every course hero variant takes the same props, so they're interchangeable. */
export interface CourseHeroProps {
  course: TifCourse;
  /** Opens the two-step register dialog (pay → form). */
  onRegister?: () => void;
}
