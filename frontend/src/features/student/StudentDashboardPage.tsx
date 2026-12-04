import {
  BookOpen,
  ClipboardCheck,
  ClipboardList,
  CircleCheck,
  Compass,
  GraduationCap,
  TrendingUp,
  User,
} from 'lucide-react';
import { Link } from 'react-router';
import { usePageMeta } from '../../lib/pageMeta';
import { Alert } from '../../components/ui/Alert';
import { buttonClasses } from '../../components/ui/buttonStyles';
import { DashboardBox } from '../../components/ui/DashboardBox';
import { EmptyState } from '../../components/ui/EmptyState';
import { SpinnerCentered } from '../../components/ui/Spinner';
import { useMyAnnouncements } from './announcementsApi';
import { useLearningDashboard } from './useLearning';
import { StudentCourseCard } from './StudentCourseCard';
import type { StudentCourseProgress } from './learningApi';

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value));
}

interface StatCardProps {
  icon: typeof GraduationCap;
  tone: string;
  label: string;
  value: string;
}

/** EduAdmin-style counter card: icon, label, and one live number. */
function StatCard({ icon: Icon, tone, label, value }: StatCardProps) {
  return (
    <div className="flex items-center gap-4 rounded-lg border border-slate-200 bg-surface p-5 shadow-sm transition-all duration-200 hover:border-accent-300 hover:shadow-md">
      <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${tone}`}>
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-sm text-ink-muted">{label}</p>
        <p className="text-2xl font-bold text-navy-950">{value}</p>
      </div>
    </div>
  );
}

function continueTarget(course: StudentCourseProgress) {
  return course.continueLessonId
    ? `/student/learning/${course.courseSlug}/lessons/${course.continueLessonId}`
    : `/student/learning/${course.courseSlug}`;
}

const QUICK_LINKS = [
  { to: '/courses', label: 'Browse courses', Icon: Compass },
  { to: '/student/enrollments', label: 'My enrollments', Icon: ClipboardList },
  { to: '/student/assessments', label: 'Take assessments', Icon: ClipboardCheck },
  { to: '/student/profile', label: 'Edit profile', Icon: User },
] as const;

/**
 * EduAdmin-style student home: counter row, My Courses grid, per-course
 * completion bars, a continue-lesson list, plus a notices sidebar — all driven
 * by approved enrollments, recorded lesson progress, and published notices.
 */
export function StudentDashboardPage() {
  usePageMeta({ title: 'Dashboard', noindex: true });
  const dashboard = useLearningDashboard();
  const announcements = useMyAnnouncements();

  if (dashboard.isPending) return <SpinnerCentered label="Loading your learning dashboard…" />;
  if (dashboard.isError) {
    return <Alert tone="danger">{dashboard.error.message || 'Your learning dashboard could not be loaded.'}</Alert>;
  }

  const data = dashboard.data;
  const header = (
    <header>
      <p className="text-xs font-bold tracking-[0.14em] text-accent-700 uppercase">Your learning</p>
      <h1 className="mt-2 text-3xl font-bold text-navy-950">Student dashboard</h1>
      <p className="mt-2 max-w-2xl text-ink-muted">
        Continue an enrolled course and see your progress from lessons you have actually completed.
      </p>
    </header>
  );

  if (data.enrolledCourseCount === 0) {
    return (
      <div className="space-y-8">
        {header}
        <EmptyState
          icon={GraduationCap}
          title="No approved course enrollments yet"
          description="Request access to a published course. Your courses will appear here after an administrator approves your request."
          action={(
            <div className="flex flex-wrap justify-center gap-2">
              <Link to="/courses" className={buttonClasses('primary', 'sm')}>
                Browse courses
              </Link>
              <Link to="/student/enrollments" className={buttonClasses('outline', 'sm')}>
                View requests
              </Link>
            </div>
          )}
        />
      </div>
    );
  }

  const startedCourses = data.courses.filter(
    (course) => course.continueLessonId && course.continueLessonTitle,
  );
  const notices = announcements.data;

  return (
    <div className="space-y-6">
      {header}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section aria-label="Learning totals" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={GraduationCap}
              tone="bg-accent-50 text-accent-700"
              label="Approved courses"
              value={`${data.enrolledCourseCount}`}
            />
            <StatCard
              icon={BookOpen}
              tone="bg-blue-50 text-blue-700"
              label="Total lessons"
              value={`${data.totalLessonCount}`}
            />
            <StatCard
              icon={CircleCheck}
              tone="bg-green-50 text-green-700"
              label="Lessons completed"
              value={`${data.completedLessonCount} / ${data.totalLessonCount}`}
            />
            <StatCard
              icon={TrendingUp}
              tone="bg-accent-50 text-accent-700"
              label="Overall progress"
              value={`${data.progressPercent}%`}
            />
          </section>

          <DashboardBox
            title="My Courses"
            action={(
              <Link
                to="/student/learning"
                className="text-sm font-semibold text-accent-700 hover:underline"
              >
                View all courses
              </Link>
            )}
          >
            <div className="grid gap-4 md:grid-cols-2">
              {data.courses.map((course) => (
                <StudentCourseCard key={course.courseId} course={course} />
              ))}
            </div>
          </DashboardBox>

          <div className="grid gap-6 md:grid-cols-2">
            <DashboardBox title="Course completion">
              <ul className="space-y-4">
                {data.courses.map((course) => (
                  <li key={course.courseId}>
                    <div className="flex items-baseline justify-between gap-3">
                      <Link
                        to={`/student/learning/${course.courseSlug}`}
                        className="truncate text-sm font-medium text-ink hover:text-accent-700 hover:underline"
                      >
                        {course.courseTitle}
                      </Link>
                      <span className="shrink-0 text-sm font-semibold text-navy-950">
                        {course.progressPercent}% complete
                      </span>
                    </div>
                    <div
                      aria-hidden="true"
                      className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200"
                    >
                      <div
                        className="h-full rounded-full bg-accent-600 transition-[width] duration-500 motion-reduce:transition-none"
                        style={{ width: `${course.progressPercent}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </DashboardBox>

            <DashboardBox title="Lessons">
              {startedCourses.length === 0 ? (
                <p className="text-sm text-ink-muted">
                  No lesson has been started yet. Open a course to begin.
                </p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {startedCourses.map((course) => (
                    <li
                      key={course.courseId}
                      className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-ink">
                          {course.continueLessonTitle}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-ink-muted">
                          {course.courseTitle}
                          {course.lastAccessedAt && (
                            <> · Last opened {formatDate(course.lastAccessedAt)}</>
                          )}
                        </p>
                      </div>
                      <Link
                        to={continueTarget(course)}
                        className={buttonClasses('outline', 'sm')}
                      >
                        Open lesson
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </DashboardBox>
          </div>
        </div>

        <aside className="space-y-6">
          {notices !== undefined && (
            <DashboardBox
              title="Notices"
              action={(
                <Link
                  to="/student/announcements"
                  className="text-sm font-semibold text-accent-700 hover:underline"
                >
                  View all announcements
                </Link>
              )}
            >
              {notices.length === 0 ? (
                <p className="text-sm text-ink-muted">No notices yet.</p>
              ) : (
                <ul className="space-y-4">
                  {notices.slice(0, 3).map((notice) => (
                    <li key={notice.id}>
                      <p className="text-sm font-medium text-ink">{notice.title}</p>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        {notice.courseTitle ?? 'Platform-wide'}
                        {notice.publishedAt && <> · {formatDate(notice.publishedAt)}</>}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </DashboardBox>
          )}

          <DashboardBox title="Quick links">
            <ul className="space-y-1">
              {QUICK_LINKS.map(({ to, label, Icon }) => (
                <li key={to}>
                  <Link
                    to={to}
                    className="flex items-center gap-3 rounded-md px-2 py-2 text-sm font-medium text-ink transition-colors hover:bg-accent-50 hover:text-accent-700 focus-visible:outline-2 focus-visible:outline-accent-500"
                  >
                    <Icon className="size-4 text-accent-700" aria-hidden="true" />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </DashboardBox>
        </aside>
      </div>
    </div>
  );
}
