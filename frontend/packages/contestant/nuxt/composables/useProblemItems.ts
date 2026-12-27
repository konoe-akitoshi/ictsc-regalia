import { api } from "@ictsc/api";
import { fetchActivity } from "~/features/activity";
import { problemListItem } from "~/features/problem/item";

/** The team's problems and their states, shared by the list and the switcher. */
export async function useProblemItems() {
  // Before the first await: the clock needs the component to be mounted with.
  const now = useClock();
  const { data: competition } = await useCompetition();
  const { data: activity } = await useAsyncData("activity", () =>
    fetchActivity(api),
  );
  const { remainingMinutes } = useProblemCooldown();
  return computed(() =>
    (competition.value?.problems ?? []).map((problem) => {
      // Newest first.
      const latest = activity.value?.find(
        (answer) => answer.problemCode === problem.code,
      );
      return problemListItem(
        problem,
        latest,
        remainingMinutes(
          problem.nextSubmittableAt,
          now.value,
          latest?.submittedAt,
        ),
        competition.value?.ranking.hidden ?? false,
      );
    }),
  );
}
