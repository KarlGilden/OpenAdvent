import { useId } from "react";
import type { AdventDay } from "../domain/advent";
import { focusRing } from "./ui/styles";

const doorFaceClass = "absolute inset-0 flex min-w-0 flex-col items-start justify-between overflow-hidden rounded-sm p-[clamp(0.75rem,2vw,1.5rem)] text-left";
const doorStatusClass = "relative inline-flex items-center gap-2 text-sm leading-none font-bold";
const doorBadgeClass = "grid size-[1.4rem] shrink-0 place-items-center rounded-full bg-accent leading-none text-primary-strong";

export interface AdventDoorProps {
	readonly day: AdventDay;
	readonly isOpened: boolean;
	readonly isLoading: boolean;
	readonly isLocked?: boolean;
	readonly content?: string;
	readonly error?: string;
	readonly onOpen: (day: AdventDay) => void;
}

function doorLabel({
	day,
	isOpened,
	isLoading,
	isLocked,
	content,
	error,
}: Omit<AdventDoorProps, "onOpen">): string {
	if (isLocked) {
		return `Day ${day}, locked`;
	}

	if (isLoading) {
		return `Day ${day}, opening`;
	}

	if (error) {
		return `Day ${day}, unavailable. Try again`;
	}

	if (content) {
		return `Day ${day}, opened`;
	}

	return `Day ${day}, ${isOpened ? "opened. Reveal again" : "unopened"}`;
}

export function AdventDoor(props: AdventDoorProps) {
	const {
		day,
		isOpened,
		isLoading,
		isLocked = false,
		content,
		error,
		onOpen,
	} = props;
	const labelId = useId();
	const descriptionId = useId();
	const status = isLocked
		? "locked"
		: isLoading
			? "loading"
			: error
				? "error"
				: content
					? "open"
					: "closed";
	const hasDescription = status === "open" || status === "error" || (status === "locked" && Boolean(error));
	const panelFinish = status === "locked"
		? "bg-spruce-800 bg-(image:--background-image-door-locked) text-text-on-dark/80"
		: status === "closed" && isOpened
			? "bg-surface-muted bg-(image:--background-image-door-reveal) text-primary-strong"
			: `bg-(image:--background-image-door-front) text-text-on-dark shadow-door-front ${status === "error" ? "bg-primary-strong" : "bg-primary"}`;

	return (
		<button
			className={`relative block size-full touch-manipulation overflow-visible rounded-sm bg-transparent perspective-[70rem]
				transition-transform duration-(--duration-fast) ease-standard
				focus-visible:z-4! motion-reduce:transition-none ${focusRing}
				${status === "open" ? "z-2" : "z-1"}
				${isLocked ? "cursor-not-allowed" : isLoading ? "cursor-wait" : "cursor-pointer hover:z-3 hover:-translate-y-[0.15rem]"}`}
			data-state={status}
			type="button"
			aria-busy={isLoading}
			aria-disabled={isLoading || undefined}
			aria-describedby={hasDescription ? descriptionId : undefined}
			aria-expanded={status === "open"}
			aria-labelledby={labelId}
			aria-pressed={isOpened || Boolean(content)}
			disabled={isLocked}
			onClick={() => {
				if (!isLocked && !isLoading) {
					onOpen(day);
				}
			}}
		>
			<span
				className="sr-only"
				id={labelId}
				aria-live="polite"
				aria-atomic="true"
			>
				{doorLabel(props)}
			</span>

			<span className={`${doorFaceClass} bg-surface-muted bg-(image:--background-image-door-reveal) text-primary-strong`} aria-hidden="true">
				{status === "open" ? (
					<>
						<span className="relative text-sm leading-none font-bold tabular-nums">{day}</span>
						<span
							className="relative line-clamp-5 font-display text-[clamp(0.875rem,1.8vw,1.125rem)] leading-tight font-bold text-balance whitespace-pre-line"
							id={status === "open" ? descriptionId : undefined}
						>
							{content}
						</span>
						<span className={doorStatusClass}>
							<span className={doorBadgeClass}>✓</span>
						</span>
					</>
				) : (
					<span className="m-auto text-lg text-primary">✦</span>
				)}
			</span>

			<span className={`${doorFaceClass} z-2 origin-left transform-3d backface-hidden
				transition-transform duration-(--duration-door) ease-standard motion-reduce:transition-none
				${panelFinish}
				${status === "open" ? "rotate-y-[-102deg]" : "rotate-y-0"}`} aria-hidden="true">
				<span className="relative font-display text-[clamp(2rem,5vw,3.5rem)] leading-[0.85] font-bold tracking-[-0.06em] tabular-nums">
					{day}
				</span>
				<span className={doorStatusClass}>
					{status === "locked" ? (
						<>
							<span className="relative h-[0.9rem] w-[1.15rem] shrink-0 rounded-[0.2rem] bg-accent shadow-door-hardware
								before:absolute before:bottom-[0.72rem] before:left-[0.2rem] before:h-[0.65rem] before:w-3
								before:rounded-t-panel before:border-[0.15rem] before:border-b-0 before:border-accent before:content-['']" />
							{error && <span className="line-clamp-2" id={descriptionId}>{error}</span>}
						</>
					) : status === "loading" ? (
						<span className="tracking-[0.08em] text-accent">•••</span>
					) : status === "error" ? (
						<>
							<span className={doorBadgeClass}>!</span>
							<span className="line-clamp-2 leading-tight font-normal" id={descriptionId}>{error}</span>
						</>
					) : isOpened ? (
						<span className={doorBadgeClass}>✓</span>
					) : (
						<span className="size-2 rounded-full bg-accent shadow-door-hardware" />
					)}
				</span>
			</span>
		</button>
	);
}
