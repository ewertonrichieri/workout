import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { ExerciseMediaItem } from "@/lib/catalog/exercises/exercise-types";
import type { PlannedExerciseInfo } from "@/lib/training/plan-types";
import { ExerciseMediaPreview } from "./exercise-media-preview";

const VIDEO: ExerciseMediaItem = { mediaType: "video", url: "https://cdn.example.test/a.mp4", thumbnailUrl: null, source: "workout-free-videos", license: "CC0-1.0" };
const GIF: ExerciseMediaItem = { mediaType: "gif", url: "https://cdn.example.test/a.gif", thumbnailUrl: null, source: "exercise-library", license: "unverified" };

function buildExercise(media: ExerciseMediaItem[]): PlannedExerciseInfo {
  return { id: "exercise-1", slug: "fake-press", name: "Supino falso", coverMedia: media[0] ?? null, media };
}

describe("ExerciseMediaPreview (spec 016)", () => {
  it("shows the first frame of the video, without playing, inside a button", () => {
    const { container } = render(<ExerciseMediaPreview exercise={buildExercise([VIDEO, GIF])} />);
    const button = screen.getByRole("button", { name: "Ver demonstração de Supino falso" });
    const thumbnail = button.querySelector("video");
    expect(thumbnail).toHaveAttribute("src", "https://cdn.example.test/a.mp4#t=0.1");
    expect(thumbnail).toHaveAttribute("preload", "metadata");
    expect(thumbnail).not.toHaveAttribute("autoplay");
    expect(container.querySelector("dialog video")).toBeNull();
  });

  it("shows the GIF itself when there is no video", () => {
    render(<ExerciseMediaPreview exercise={buildExercise([GIF])} />);
    expect(screen.getByRole("button", { name: "Ver demonstração de Supino falso" }).querySelector("img")).toHaveAttribute("src", GIF.url);
  });

  it("opens a dialog that plays the video and closes it", () => {
    render(<ExerciseMediaPreview exercise={buildExercise([VIDEO])} />);
    fireEvent.click(screen.getByRole("button", { name: "Ver demonstração de Supino falso" }));
    const dialog = screen.getByRole("dialog", { name: "Demonstração de Supino falso" });
    const player = within(dialog).getByLabelText("Demonstração de Supino falso");
    expect(player).toHaveAttribute("src", VIDEO.url);
    expect(player).toHaveAttribute("autoplay");
    fireEvent.click(within(dialog).getByRole("button", { name: "Fechar" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("is a plain icon, not a button, without media", () => {
    render(<ExerciseMediaPreview exercise={buildExercise([])} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
