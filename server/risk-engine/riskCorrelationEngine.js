
const calculateRiskCorrelation = ({
    behaviorScore,
    behaviorStatus,
    behaviorConfidence,
    behaviorSignals,
    eventType,
    recentFailedAttempts,
    credentialRiskScore,
    credentialRiskLevel,
    credentialRiskReason
}) => {

    let score = 0;
    const evidence = [];
    const actions = [];
    const contributions = [];

    const riskFactors = {
        behavioralAnomaly: behaviorScore ?? 0,
        credentialExposure: credentialRiskScore ?? 0,
        recentFailedAttempts: recentFailedAttempts ?? 0
    };

    if (behaviorStatus === "SUSPICIOUS") {
        score += 25;

        const explanation =
            "Authentication behavior differs from the user's normal pattern";

        evidence.push(explanation);

        contributions.push({
            signal: "Behavioral Anomaly",
            points: 25,
            explanation
        });
    }

    if (behaviorStatus === "ANOMALOUS") {
        score += 40;

        const explanation =
            "Authentication behavior is highly unusual for this user";

        evidence.push(explanation);

        contributions.push({
            signal: "Highly Anomalous Behavior",
            points: 40,
            explanation
        });
    }

    if (recentFailedAttempts >= 3) {
        score += 20;

        const explanation =
            `${recentFailedAttempts} failed login attempts detected recently`;

        evidence.push(explanation);

        contributions.push({
            signal: "Repeated Failed Logins",
            points: 20,
            explanation
        });
    }

    if (recentFailedAttempts >= 5) {
        score += 15;

        const explanation =
            "Repeated authentication failures may indicate credential attack activity";

        evidence.push(explanation);

        contributions.push({
            signal: "High-Frequency Login Failures",
            points: 15,
            explanation
        });
    }

    if (
        eventType === "LOGIN_SUCCESS" &&
        recentFailedAttempts >= 3
    ) {
        score += 20;

        const explanation =
            "Successful authentication occurred after multiple failed attempts";

        evidence.push(explanation);

        contributions.push({
            signal: "Successful Login After Failed Attempts",
            points: 20,
            explanation
        });

        actions.push(
            "Require additional authentication"
        );
    }

    if (
        behaviorScore >= 70 &&
        eventType === "LOGIN_SUCCESS"
    ) {
        evidence.push(
            "Successful login occurred despite highly anomalous behavior"
        );
        actions.push(
            "Require additional authentication"
        );
    }

    if (
        credentialRiskLevel === "HIGH" &&
        credentialRiskScore > 0
    ) {
        const credentialContribution = Math.round(
            credentialRiskScore * 0.75
        );

        score += credentialContribution;

        const explanation =
            credentialRiskReason ||
            "Credential exposure risk detected";

        evidence.push(explanation);

        contributions.push({
            signal: "Credential Exposure",
            points: credentialContribution,
            explanation
        });

        if (eventType === "LOGIN_SUCCESS") {
            actions.push(
                "Consider credential reset"
            );
        }
    }

    score = Math.min(score, 100);

    let level;

    if (score >= 80) {
        level = "CRITICAL";
    } else if (score >= 60) {
        level = "HIGH";
    } else if (score >= 30) {
        level = "MEDIUM";
    } else {
        level = "LOW";
    }

    if (level === "CRITICAL") {
        actions.push(
            "Review account activity and consider session revocation"
        );
    } else if (level === "HIGH") {
        actions.push(
            "Monitor account and require stronger verification"
        );
    } else if (level === "MEDIUM") {
        actions.push(
            "Monitor authentication activity"
        );
    }

    const uniqueActions = [...new Set(actions)];

    return {
        score,
        level,
        confidence: behaviorConfidence,
        riskFactors,
        evidence,
        contributions,
        recommendedActions: uniqueActions
    };
};

module.exports = {
    calculateRiskCorrelation
};
