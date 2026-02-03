/**
 * Reminder Scheduler Job Processor
 * Schedules and sends medication reminder notifications
 */

import { reminderQueue, scheduleAckWatcher } from './queues.js';
import { sendReminderPush } from '../adapters/push/index.js';
import ReminderEvent from '../models/ReminderEvent.js';
import Medication from '../models/Medication.js';
import User from '../models/User.js';
import Profile from '../models/Profile.js';

/**
 * Process reminder job
 * Sends push notification and creates ReminderEvent record
 */
reminderQueue.process(async (job) => {
    const { medicationId, profileId, scheduledTime } = job.data;

    // Get medication details
    const medication = await Medication.findById(medicationId);
    if (!medication || !medication.isActive) {
        return { skipped: true, reason: 'Medication not found or inactive' };
    }

    // Get profile and owner user for push subscription
    const profile = await Profile.findById(profileId);
    if (!profile) {
        return { skipped: true, reason: 'Profile not found' };
    }

    const user = await User.findById(profile.ownerId);
    if (!user) {
        return { skipped: true, reason: 'User not found' };
    }

    // Create reminder event record
    const reminderEvent = await ReminderEvent.create({
        profileId,
        medicationId,
        scheduledTime: new Date(scheduledTime),
        status: 'pending',
        serverTs: new Date()
    });

    // Attempt push notification if user has subscription
    if (user.pushSubscription?.endpoint) {
        try {
            const result = await sendReminderPush({
                subscription: user.pushSubscription,
                medicationName: medication.name,
                dosage: medication.dosage,
                reminderId: reminderEvent._id.toString(),
                profileId: profileId.toString()
            });

            if (result.success) {
                await ReminderEvent.findByIdAndUpdate(reminderEvent._id, {
                    status: 'sent',
                    pushSentAt: new Date()
                });

                // Schedule ack watcher to check if acknowledged within 30 minutes
                await scheduleAckWatcher({
                    reminderId: reminderEvent._id.toString(),
                    profileId: profileId.toString(),
                    medicationId: medicationId.toString(),
                    medicationName: medication.name,
                    dosage: medication.dosage,
                    userPhone: user.phone
                }, 30);

                return { success: true, reminderId: reminderEvent._id };
            }

            // Push subscription expired - mark for SMS fallback
            if (result.expired) {
                await User.findByIdAndUpdate(user._id, {
                    $unset: { pushSubscription: 1 }
                });
            }
        } catch (error) {
            // Log error but continue - will fall back to SMS via ack watcher
            console.error('Push notification failed:', error.message);
        }
    }

    // If no push subscription or push failed, schedule immediate SMS fallback
    if (medication.channels.includes('sms')) {
        await scheduleAckWatcher({
            reminderId: reminderEvent._id.toString(),
            profileId: profileId.toString(),
            medicationId: medicationId.toString(),
            medicationName: medication.name,
            dosage: medication.dosage,
            userPhone: user.phone,
            immediateSms: true
        }, 0);
    }

    return { success: true, reminderId: reminderEvent._id, pushFailed: true };
});

/**
 * Schedule reminders for a medication
 * Called when medication is created or updated
 */
export async function scheduleMedicationReminders(medication) {
    const { _id: medicationId, profileId, times, timezone } = medication;

    // For each time in the medication schedule
    for (const time of times) {
        const [hours, minutes] = time.split(':').map(Number);

        // Calculate next occurrence
        const now = new Date();
        const scheduledTime = new Date();
        scheduledTime.setHours(hours, minutes, 0, 0);

        // If time has passed today, schedule for tomorrow
        if (scheduledTime <= now) {
            scheduledTime.setDate(scheduledTime.getDate() + 1);
        }

        // Add job to queue
        await reminderQueue.add({
            medicationId: medicationId.toString(),
            profileId: profileId.toString(),
            scheduledTime: scheduledTime.toISOString(),
            time
        }, {
            delay: scheduledTime.getTime() - now.getTime(),
            jobId: `reminder-${medicationId}-${time}-${scheduledTime.toISOString().split('T')[0]}`
        });
    }
}

/**
 * Cancel scheduled reminders for a medication
 */
export async function cancelMedicationReminders(medicationId) {
    const jobs = await reminderQueue.getJobs(['delayed', 'waiting']);

    for (const job of jobs) {
        if (job.data.medicationId === medicationId.toString()) {
            await job.remove();
        }
    }
}

export default {
    scheduleMedicationReminders,
    cancelMedicationReminders
};
