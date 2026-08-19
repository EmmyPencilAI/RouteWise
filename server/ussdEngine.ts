import { store } from './store';
import { searchRoutes } from './routingEngine';

interface UssdSession {
  sessionId: string;
  phoneNumber: string;
  currentStep: string;
  data: Record<string, any>;
  lastUpdated: number;
}

const activeSessions: Map<string, UssdSession> = new Map();

export function handleUssdRequest(sessionId: string, phoneNumber: string, text: string): { 
  response: string; 
  shouldClose: boolean;
  actionTaken?: string;
} {
  let session = activeSessions.get(sessionId);
  
  // Clean up old sessions (> 5 minutes)
  const now = Date.now();
  if (session && now - session.lastUpdated > 300000) {
    activeSessions.delete(sessionId);
    session = undefined;
  }

  if (!session) {
    session = {
      sessionId,
      phoneNumber: phoneNumber || '+2348012345678',
      currentStep: 'MAIN_MENU',
      data: {},
      lastUpdated: now
    };
    activeSessions.set(sessionId, session);
  } else {
    session.lastUpdated = now;
  }

  const input = (text || '').trim();

  // Root main menu
  if (session.currentStep === 'MAIN_MENU' && !input) {
    return {
      response: 
`Welcome to RouteWise
Intelligent Transit & Safety

1. Plan Journey
2. Check Fare
3. Report Incident
4. Safety Alert
5. My Saved Trips
6. Emergency SOS`,
      shouldClose: false
    };
  }

  // State Machine Transitions
  switch (session.currentStep) {
    case 'MAIN_MENU': {
      if (input === '1') {
        session.currentStep = 'PLAN_ORIGIN';
        return {
          response: `RouteWise Journey Planner\n\nEnter starting point (e.g. Ojota, Ikeja, Oshodi):`,
          shouldClose: false
        };
      } else if (input === '2') {
        session.currentStep = 'FARE_ORIGIN';
        return {
          response: `RouteWise Fare Intelligence\n\nEnter origin for fare estimate:`,
          shouldClose: false
        };
      } else if (input === '3') {
        session.currentStep = 'REPORT_CATEGORY';
        return {
          response: 
`Report Transport/Safety Incident:
1. Robbery / Theft
2. Harassment
3. Unsafe Driving
4. Overcharging
5. Accident
6. Road Blockage / Flood
0. Back`,
          shouldClose: false
        };
      } else if (input === '4') {
        const activeAlerts = store.incidents.slice(0, 3);
        const alertsText = activeAlerts.map((a, idx) => `${idx + 1}. ${a.incidentType} at ${a.locationName} (${a.timeReported})`).join('\n');
        return {
          response: `RouteWise Safety Radar\n\nActive Alerts:\n${alertsText || 'No critical alerts active.'}\n\nStay alert in transit hubs.`,
          shouldClose: true
        };
      } else if (input === '5') {
        return {
          response: `My Saved Frequent Trips:\n\n1. Ojota -> Yaba (Work)\n   Est: ₦800-₦1,100 | 54 min\n2. Ikeja -> CMS Marina\n   Est: ₦750-₦1,000 | 48 min\n\nReply with number to check status or 0 to exit:`,
          shouldClose: true
        };
      } else if (input === '6') {
        session.currentStep = 'SOS_CONFIRM';
        return {
          response: `EMERGENCY SOS ALERT\n\nAre you in immediate danger?\n\n1. YES - Trigger Emergency SOS\n2. NO - Cancel`,
          shouldClose: false
        };
      }
      return {
        response: `Invalid choice.\n\n1. Plan Journey\n2. Check Fare\n3. Report Incident\n4. Safety Alert\n5. Saved Trips\n6. SOS`,
        shouldClose: false
      };
    }

    // --- JOURNEY PLANNING ---
    case 'PLAN_ORIGIN': {
      session.data.origin = input || 'Ojota';
      session.currentStep = 'PLAN_DESTINATION';
      return {
        response: `Starting from: ${session.data.origin}\n\nEnter destination (e.g. Yaba, CMS, Lekki):`,
        shouldClose: false
      };
    }

    case 'PLAN_DESTINATION': {
      session.data.destination = input || 'Yaba';
      const searchRes = searchRoutes({ origin: session.data.origin, destination: session.data.destination });
      const rec = searchRes.routes[0];
      
      session.data.currentRoutes = searchRes.routes;
      session.currentStep = 'PLAN_OPTIONS';

      if (!rec) {
        return {
          response: `RouteWise: Route information currently being surveyed for ${session.data.origin} to ${session.data.destination}.\n\nTry major terminals (Ojota, Yaba, Ikeja, Oshodi, CMS).`,
          shouldClose: true
        };
      }

      const modesSummary = rec.segments
        .filter(s => s.mode !== 'walking')
        .map(s => `${s.originName.split(' ')[0]}->${s.destinationName.split(' ')[0]} (${s.mode.toUpperCase()})`)
        .join('\n');

      return {
        response: 
`RouteWise Plan:
${session.data.origin} -> ${session.data.destination}

${modesSummary}

Est Fare: ${rec.currency}${rec.minFare}–${rec.currency}${rec.maxFare}
Est Time: ${rec.totalMinutes} min
Safety: ${rec.riskLevel === 'LOW' ? '🟢 Lower reported risk' : '🟡 Moderate risk'}

1. Human local instructions
2. Safer option
3. Cheapest option
0. Main Menu`,
        shouldClose: false
      };
    }

    case 'PLAN_OPTIONS': {
      const routes = session.data.currentRoutes || [];
      if (input === '1') {
        const r = routes[0];
        const humanSteps = r.segments
          .map((s: any, idx: number) => `${idx + 1}. ${s.humanInstruction}`)
          .join('\n');
        return {
          response: `Local Transit Instructions:\n\n${humanSteps}\n\nEst Fare: ₦${r.minFare}-₦${r.maxFare}\nSafe travels!`,
          shouldClose: true
        };
      } else if (input === '2') {
        const safer = routes.find((r: any) => r.priorityType === 'safer') || routes[0];
        return {
          response: `Safer Option:\n${safer.title}\nModes: ${safer.modes.join('->')}\nFare: ₦${safer.minFare}-₦${safer.maxFare}\nTime: ${safer.totalMinutes} min\nSafety Score: ${safer.safetyScore}/100\nNote: ${safer.riskReason}`,
          shouldClose: true
        };
      } else if (input === '3') {
        const cheap = routes.find((r: any) => r.priorityType === 'cheapest') || routes[0];
        return {
          response: `Cheapest Option:\n${cheap.title}\nModes: ${cheap.modes.join('->')}\nFare: ₦${cheap.minFare}-₦${cheap.maxFare}\nTime: ${cheap.totalMinutes} min\nNote: ${cheap.riskReason}`,
          shouldClose: true
        };
      }
      activeSessions.delete(sessionId);
      return {
        response: `Session ended. Dial *384*768# anytime for RouteWise.`,
        shouldClose: true
      };
    }

    // --- FARE CHECK ---
    case 'FARE_ORIGIN': {
      session.data.fareOrigin = input || 'Ojota';
      session.currentStep = 'FARE_DESTINATION';
      return {
        response: `Origin: ${session.data.fareOrigin}\n\nEnter destination to check fare:`,
        shouldClose: false
      };
    }

    case 'FARE_DESTINATION': {
      const dest = input || 'Anthony';
      const analytics = store.getFareAnalytics(session.data.fareOrigin, dest);
      return {
        response: 
`RouteWise Fare Intel:
${session.data.fareOrigin} -> ${dest}

Observed Range: ${analytics.currentEstimate}
Average Fare: ₦${analytics.averageFare}
7-Day Average: ₦${analytics.sevenDayAverage}
Confidence: ${analytics.confidence}
Trend: +${analytics.trendPercentage}% (Peak time)

Based on recent commuter observations.`,
        shouldClose: true
      };
    }

    // --- REPORT INCIDENT ---
    case 'REPORT_CATEGORY': {
      const catMap: Record<string, string> = {
        '1': 'Robbery / Theft',
        '2': 'Harassment',
        '3': 'Unsafe Driving',
        '4': 'Overcharging',
        '5': 'Accident',
        '6': 'Road Blockage'
      };
      if (!catMap[input]) {
        activeSessions.delete(sessionId);
        return { response: 'Report cancelled.', shouldClose: true };
      }
      session.data.reportCategory = catMap[input];
      session.currentStep = 'REPORT_LOCATION';
      return {
        response: `Selected: ${session.data.reportCategory}\n\nEnter landmark or location (e.g. Oshodi Terminal, Anthony Bridge):`,
        shouldClose: false
      };
    }

    case 'REPORT_LOCATION': {
      const location = input || 'Oshodi Concourse';
      const inc = store.addIncident({
        category: 'security',
        incidentType: session.data.reportCategory || 'Threat / Incident',
        locationName: location,
        neighborhood: location.split(' ')[0],
        latitude: 6.5492,
        longitude: 3.3536,
        description: `Community report submitted via USSD session (*384*768#) from ${session.phoneNumber}`,
        isAnonymous: true,
        severity: 'medium',
        impactOnTransit: 'Community safety alert active'
      });

      activeSessions.delete(sessionId);
      return {
        response: `Report Logged (#${inc.id})\n\nThank you for keeping commuters safe.\nRouteWise safety moderators have been notified.`,
        shouldClose: true,
        actionTaken: `INCIDENT_REPORTED:${inc.id}`
      };
    }

    // --- SOS WORKFLOW ---
    case 'SOS_CONFIRM': {
      if (input === '1') {
        const sos = store.createSos(
          `USSD Commuter ${session.phoneNumber.slice(-4)}`,
          6.5492,
          3.3536,
          'USSD Cell Tower Concourse (Lagos)',
          'USSD Fast Trigger',
          'Emergency SOS via *384*768#'
        );
        activeSessions.delete(sessionId);
        return {
          response: 
`EMERGENCY ALERT ACTIVATED (${sos.emergencyCode})

1. Your 2 trusted contacts have been alerted via SMS.
2. Lagos State Emergency (LASEMA/RRS) dispatch center notified.
3. Stay in a lit, populated area if possible.

Help is on the way. Ref: ${sos.emergencyCode}`,
          shouldClose: true,
          actionTaken: `SOS_TRIGGERED:${sos.emergencyCode}`
        };
      }
      activeSessions.delete(sessionId);
      return {
        response: `Emergency SOS cancelled. Stay safe.`,
        shouldClose: true
      };
    }

    default: {
      activeSessions.delete(sessionId);
      return {
        response: `Session expired or invalid input. Dial *384*768# to restart.`,
        shouldClose: true
      };
    }
  }
}
