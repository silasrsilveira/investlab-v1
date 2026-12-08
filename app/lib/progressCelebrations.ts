import { ACHIEVEMENTS, type AchievementId } from "./achievementSystem";
import {
  CAMPAIGN_MISSIONS,
  getMissionXpReward,
  type MissionId,
} from "./missionCampaign";
import { PLAYER_LEVELS } from "./playerLevels";

export interface ProgressCelebration {
  id: string;
  type: "achievement" | "mission" | "level";
  title: string;
  description: string;
  icon: string;
  xp: number;
  levelUpNames: string[];
  missionTitle?: string;
}

export interface ProgressRewardSnapshot {
  ownerId: string | null;
  xp: number;
  achievements: readonly AchievementId[];
  missionXpAwarded: readonly MissionId[];
}

export function getProgressCelebrations(
  previous: ProgressRewardSnapshot,
  current: ProgressRewardSnapshot,
): ProgressCelebration[] {
  const newAchievements = current.achievements.filter(
    (id) => !previous.achievements.includes(id),
  );
  const newMissions = current.missionXpAwarded.filter(
    (id) => !previous.missionXpAwarded.includes(id),
  );
  const celebrations: ProgressCelebration[] = newAchievements.map((id) => {
    const achievement = ACHIEVEMENTS.find((item) => item.id === id)!;
    const relatedMissions = CAMPAIGN_MISSIONS.filter(
      (mission) =>
        mission.relatedAchievement === id && newMissions.includes(mission.id),
    );
    return {
      id: `achievement-${id}`,
      type: "achievement",
      title: achievement.title,
      description: achievement.description,
      icon: achievement.icon,
      xp: 50,
      levelUpNames: [],
      ...(relatedMissions.length > 0
        ? { missionTitle: relatedMissions.map((mission) => mission.title).join(", ") }
        : {}),
    };
  });

  for (const id of newMissions) {
    const mission = CAMPAIGN_MISSIONS.find((item) => item.id === id);
    if (!mission) continue;
    if (
      mission.relatedAchievement &&
      newAchievements.includes(mission.relatedAchievement)
    ) {
      continue;
    }
    celebrations.push({
      id: `mission-${id}`,
      type: "mission",
      title: mission.title,
      description: mission.objective,
      icon: mission.icon,
      xp: getMissionXpReward(id, current.achievements),
      levelUpNames: [],
    });
  }

  const levelUpNames = PLAYER_LEVELS.filter(
    (level) => level.minXp > previous.xp && level.minXp <= current.xp,
  ).map((level) => level.name);
  if (levelUpNames.length > 0 && celebrations.length > 0) {
    celebrations[celebrations.length - 1].levelUpNames = levelUpNames;
  } else if (levelUpNames.length > 0) {
    celebrations.push({
      id: `level-${current.xp}`,
      type: "level",
      title: "Novo nível desbloqueado!",
      description: "Sua dedicação fez a experiência do investidor evoluir.",
      icon: "⬆️",
      xp: Math.max(0, current.xp - previous.xp),
      levelUpNames,
    });
  }

  return celebrations;
}
