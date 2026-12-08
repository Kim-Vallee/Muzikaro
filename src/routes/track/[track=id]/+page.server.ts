import type { Actions, PageServerLoad } from "./$types";
import { getTrackById, deleteTrackById, showTrackById, hideTrackById } from "$lib/server/db/music";
import { error, fail, redirect } from '@sveltejs/kit';
import { getAudioPath } from "$lib/assets";
import { rm } from "node:fs/promises";

export const load: PageServerLoad = async ({ locals, params }) => {
    let isAuthenticated = Boolean(locals.user);
    let track = await getTrackById(Number(params.track), isAuthenticated);
    if (!track) {
        error(404, {
            message: 'Track does not exist'
        });
    }
    return {
        track: {
            ...track,
            audioUrl: `/content/track/${track.audioFile}`,
        },
        isAuthenticated: isAuthenticated,
    };
};

export const actions: Actions = {
    delete_track: async ({ locals, request }) => {
        const isAuthenticated = Boolean(locals.user);
        if (!isAuthenticated) {
            throw error(403, 'You must be authenticated to delete a track');
        }

        const formData = await request.formData();
        const trackId = Number.parseInt(String(formData.get('trackId') ?? ''));

        if (!trackId || Number.isNaN(trackId)) {
            return fail(400, { error: 'Track Id is not valid' });
        }

        const deletedTrack = await deleteTrackById(trackId);

        if (!deletedTrack) {
            return fail(400, { error: "No track corresponding to this Id" });
        }

        const filePath = getAudioPath(deletedTrack.audioFile);

        try {
            await rm(filePath);
        } catch (err) {
            console.log(err);
            return {type: 'warning', message: `Successfully deleted track ${deletedTrack.title}(${deletedTrack.id}). Could not delete audio file!`}
        }

        return {type: 'success', message: `Successfully deleted track ${deletedTrack.title}(${deletedTrack.id})`}
    },
    hide_track: async ({ locals, request }) => {
        const isAuthenticated = Boolean(locals.user);
        if (!isAuthenticated) {
            throw error(403, 'You must be authenticated to change the visibility of a track');
        }

        const formData = await request.formData();
        const trackId = Number.parseInt(String(formData.get('trackId') ?? ''));

        if (!trackId || Number.isNaN(trackId)) {
            return fail(400, { error: 'Track Id is not valid' });
        }

        const track = await getTrackById(trackId, true);

        if (!track) {
            return fail(400, { error: "No track corresponding to this Id" });
        }

        if (track.hidden) {
            await showTrackById(track.id);
            return { success: true, message: `Track ${track.title} (id ${track.id}) was shown successfully.` };
        }

        await hideTrackById(track.id);

        return { success: true, message: `Track ${track.title} (id ${track.id}) was hidden successfully.` };
    }
}