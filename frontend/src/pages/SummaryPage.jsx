import { useState, useEffect } from 'react';
import { Card, Button } from '../components/ui';
import { format, subDays } from 'date-fns';
import { useAuth } from '../contexts/AuthContext';
import { getSummaries, generateSummary, saveSummaryPdf, nativeShareSummary } from '../api/summaries';

/**
 * Summary Page
 * 
 * Generate consultation summaries as PDF.
 */
function SummaryPage() {
    const { activeProfile } = useAuth();
    const [startDate, setStartDate] = useState(format(subDays(new Date(), 30), 'yyyy-MM-dd'));
    const [endDate, setEndDate] = useState(format(new Date(), 'yyyy-MM-dd'));
    const [generating, setGenerating] = useState(false);
    const [loading, setLoading] = useState(false);
    const [summaries, setSummaries] = useState([]);

    // Fetch existing summaries on mount
    useEffect(() => {
        if (activeProfile?._id) {
            fetchSummaries();
        }
    }, [activeProfile]);

    const fetchSummaries = async () => {
        if (!activeProfile?._id) return;
        setLoading(true);
        try {
            const data = await getSummaries(activeProfile._id);
            setSummaries(data || []);
        } catch (error) {
            console.error('Error fetching summaries:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleGenerateSummary = async () => {
        if (!activeProfile?._id) return;
        setGenerating(true);

        try {
            await generateSummary(activeProfile._id, {
                startDate: new Date(startDate).toISOString(),
                endDate: new Date(endDate).toISOString(),
                includeSymptoms: true,
                includeMedications: true,
                includeAppointments: true,
                includeHealthMetrics: true
            });
            fetchSummaries(); // Refresh list
        } catch (error) {
            console.error('Error generating summary:', error);
        } finally {
            setGenerating(false);
        }
    };

    const handleDownload = async (summaryId) => {
        if (!activeProfile?._id) return;
        try {
            await saveSummaryPdf(
                activeProfile._id,
                summaryId,
                `MediBuddy-Summary-${format(new Date(), 'yyyy-MM-dd')}.pdf`
            );
        } catch (error) {
            console.error('Error downloading PDF:', error);
        }
    };

    const handleShare = async (summaryId) => {
        if (!activeProfile?._id) return;
        try {
            await nativeShareSummary(activeProfile._id, summaryId, 'Health Summary');
        } catch (error) {
            console.error('Error sharing PDF:', error);
        }
    };

    return (
        <div className="px-4 py-6 space-y-6">
            {/* Header */}
            <header>
                <h1 className="text-display-lg text-slate-900">Consultation Summary</h1>
                <p className="text-body-md text-slate-600 mt-1">
                    Generate PDF reports to share with your doctor.
                </p>
            </header>

            {/* Generate Form */}
            <Card className="space-y-4">
                <h2 className="text-display-md text-slate-900">Generate New Summary</h2>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                            From
                        </label>
                        <input
                            type="date"
                            className="input"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                            To
                        </label>
                        <input
                            type="date"
                            className="input"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                        />
                    </div>
                </div>

                <Button
                    fullWidth
                    loading={generating}
                    onClick={handleGenerateSummary}
                >
                    Generate PDF Summary
                </Button>
            </Card>

            {/* What's Included */}
            <Card>
                <h3 className="font-medium text-slate-900 mb-3">What's included:</h3>
                <ul className="space-y-2 text-body-sm text-slate-600">
                    <li className="flex items-center gap-2">
                        <span className="text-mint-500">✓</span>
                        Medication history and adherence
                    </li>
                    <li className="flex items-center gap-2">
                        <span className="text-mint-500">✓</span>
                        Symptom log with severity trends
                    </li>
                    <li className="flex items-center gap-2">
                        <span className="text-mint-500">✓</span>
                        Timeline visualization
                    </li>
                    <li className="flex items-center gap-2">
                        <span className="text-mint-500">✓</span>
                        Doctor-friendly format
                    </li>
                </ul>
            </Card>

            {/* Previous Summaries */}
            {loading ? (
                <div className="space-y-3">
                    <div className="h-20 bg-slate-100 rounded-xl animate-pulse" />
                    <div className="h-20 bg-slate-100 rounded-xl animate-pulse" />
                </div>
            ) : summaries.length > 0 && (
                <section>
                    <h2 className="text-display-md text-slate-900 mb-4">Previous Summaries</h2>
                    <div className="space-y-3">
                        {summaries.map(summary => (
                            <Card key={summary._id}>
                                <div className="flex items-center justify-between mb-3">
                                    <div>
                                        <h3 className="font-medium text-slate-900">
                                            {format(new Date(summary.startDate), 'MMM d')} - {format(new Date(summary.endDate), 'MMM d, yyyy')}
                                        </h3>
                                        <p className="text-body-sm text-slate-500">
                                            Generated {format(new Date(summary.createdAt), 'MMM d, h:mm a')}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        variant="secondary"
                                        size="sm"
                                        className="flex-1"
                                        onClick={() => handleDownload(summary._id)}
                                    >
                                        📥 Download
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="flex-1"
                                        onClick={() => handleShare(summary._id)}
                                    >
                                        🔗 Share
                                    </Button>
                                </div>
                            </Card>
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
}

export default SummaryPage;
