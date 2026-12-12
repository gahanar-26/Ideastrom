
/* ==========================================
   SCAMSENSE AI - COMPLETE SCRIPT
   Message Scanner
   QR Code Scanner
   Link Checker
   Image Analyzer
   Common Animated Risk Speedometer
   Login and Registration
   Logout
   Recent Analysis History
========================================== */


// ==========================================
// 1. COMMON FUNCTIONS
// ==========================================

function addTextElement(parent, tag, text, className = "") {
    const element = document.createElement(tag);
    element.textContent = text;

    if (className) {
        element.className = className;
    }

    parent.appendChild(element);
    return element;
}


// ==========================================
// 2. COMMON RISK SPEEDOMETER
// ==========================================

const globalNeedle = document.getElementById("globalNeedle");
const globalRiskText = document.getElementById("globalRiskText");
const globalRiskDescription = document.getElementById("globalRiskDescription");
const globalMeterBadge = document.getElementById("globalMeterBadge");
const globalMeterTool = document.getElementById("globalMeterTool");

let currentAnalysisTool = "Unknown";


function startGlobalAnalysis(toolName) {

    currentAnalysisTool = toolName;

    if (!globalNeedle) return;

    globalNeedle.classList.remove("moving");
    globalNeedle.style.transform = "";

    globalNeedle.classList.add("moving");

    if (globalMeterTool) {
        globalMeterTool.textContent = toolName + " is being checked.";
    }

    if (globalMeterBadge) {
        globalMeterBadge.textContent = "ANALYZING";
        globalMeterBadge.className = "analyzing";
    }

    if (globalRiskText) {
        globalRiskText.textContent = "ANALYZING...";
        globalRiskText.className = "";
    }

    if (globalRiskDescription) {
        globalRiskDescription.textContent =
            "Please wait while ScamSense checks for suspicious indicators.";
    }
}


// ==========================================
// DETERMINE FINAL RISK LEVEL
// ==========================================

function getRiskLevel(data) {

    const level = String(data?.riskLevel || "").toLowerCase();

    if (level.includes("high") || level.includes("critical")) {
        return "high";
    }

    if (level.includes("medium") || level.includes("moderate")) {
        return "medium";
    }

    if (level.includes("low") || level.includes("safe")) {
        return "low";
    }

    const score = Number(data?.riskScore);

    if (
        data?.riskScore !== undefined &&
        data?.riskScore !== null &&
        data?.riskScore !== "" &&
        Number.isFinite(score)
    ) {
        if (score >= 65) return "high";
        if (score >= 35) return "medium";
        return "low";
    }

    return "medium";
}


// ==========================================
// 3. RECENT ANALYSIS HISTORY
// ==========================================

const historyList = document.getElementById("historyList");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");

function getAnalysisHistory() {

    try {
        const history = JSON.parse(
            localStorage.getItem("scamSenseHistory")
        );

        return Array.isArray(history) ? history : [];

    } catch (error) {
        return [];
    }
}


function saveAnalysisHistory(toolName, riskLevel) {

    const history = getAnalysisHistory();

    const entry = {
        tool: toolName,
        risk: String(riskLevel).toLowerCase(),
        date: new Date().toLocaleString()
    };

    history.unshift(entry);

    try {
        localStorage.setItem(
            "scamSenseHistory",
            JSON.stringify(history.slice(0, 10))
        );
    } catch (error) {
        console.error("Unable to save analysis history:", error);
    }

    displayAnalysisHistory();
}


function displayAnalysisHistory() {

    if (!historyList) return;

    historyList.replaceChildren();

    const history = getAnalysisHistory();

    if (history.length === 0) {

        const empty = document.createElement("p");

        empty.className = "empty-history";

        empty.textContent =
            "No analysis history yet. Start scanning to see your results here.";

        historyList.appendChild(empty);

        return;
    }

    history.forEach(item => {

        const card = document.createElement("div");
        card.className = "history-item";

        const details = document.createElement("div");

        const heading = document.createElement("h3");
        heading.textContent = item.tool || "Unknown Scanner";

        const date = document.createElement("p");
        date.textContent = item.date || "Date unavailable";

        const risk = document.createElement("span");

        const validRisk = ["low", "medium", "high"].includes(
            String(item.risk).toLowerCase()
        ) ? String(item.risk).toLowerCase() : "medium";

        risk.className = "history-risk " + validRisk;
        risk.textContent = validRisk.toUpperCase() + " RISK";

        details.appendChild(heading);
        details.appendChild(date);

        card.appendChild(details);
        card.appendChild(risk);

        historyList.appendChild(card);
    });
}


// CLEAR HISTORY

if (clearHistoryBtn) {

    clearHistoryBtn.addEventListener("click", () => {

        const confirmClear = confirm(
            "Are you sure you want to clear all recent analysis history?"
        );

        if (!confirmClear) return;

        localStorage.removeItem("scamSenseHistory");

        displayAnalysisHistory();
    });
}


// LOAD HISTORY ON PAGE REFRESH

displayAnalysisHistory();


// ==========================================
// 4. MOVE SPEEDOMETER TO FINAL RISK LEVEL
// ==========================================

function finishGlobalAnalysis(level, description = "") {

    if (!globalNeedle) return;

    const normalized = String(level || "").toLowerCase();

    let finalLevel = "medium";
    let angle = 0;

    if (
        normalized.includes("low") ||
        normalized.includes("safe") ||
        normalized.includes("no obvious")
    ) {
        finalLevel = "low";
        angle = -65;

    } else if (
        normalized.includes("high") ||
        normalized.includes("critical")
    ) {
        finalLevel = "high";
        angle = 65;
    }

    globalNeedle.classList.remove("moving");

    globalNeedle.style.transform = `rotate(${angle}deg)`;

    if (globalRiskText) {
        globalRiskText.textContent = finalLevel.toUpperCase() + " RISK";
        globalRiskText.className = finalLevel;
    }

    if (globalMeterBadge) {
        globalMeterBadge.textContent = "ANALYSIS COMPLETE";
        globalMeterBadge.className = finalLevel;
    }

    if (globalRiskDescription) {
        globalRiskDescription.textContent =
            description ||
            "Analysis completed. Review the scanner results below.";
    }

    // SAVE SUCCESSFUL ANALYSIS TO HISTORY
    saveAnalysisHistory(currentAnalysisTool, finalLevel);
}


// ==========================================
// HANDLE ERRORS
// ==========================================

function failGlobalAnalysis(message) {

    if (globalNeedle) {
        globalNeedle.classList.remove("moving");
        globalNeedle.style.transform = "rotate(0deg)";
    }

    if (globalMeterBadge) {
        globalMeterBadge.textContent = "ERROR";
        globalMeterBadge.className = "";
    }

    if (globalRiskText) {
        globalRiskText.textContent = "ANALYSIS FAILED";
        globalRiskText.className = "";
    }

    if (globalRiskDescription) {
        globalRiskDescription.textContent =
            message || "Unable to complete the analysis. Please try again.";
    }
}


// ==========================================
// 5. DISPLAY GEMINI RESULTS
// ==========================================

function displayResults(data, container, wrapper = null) {

    container.replaceChildren();

    const riskLevel = String(data.riskLevel || "Unknown").toUpperCase();
    const riskScore = Number(data.riskScore);

    addTextElement(container, "h3", `Risk Level: ${riskLevel}`);

    if (
        data.riskScore !== undefined &&
        data.riskScore !== null &&
        data.riskScore !== "" &&
        Number.isFinite(riskScore)
    ) {
        addTextElement(
            container,
            "p",
            `Estimated Risk Score: ${Math.max(0, Math.min(100, riskScore))}/100`
        );
    }

    addTextElement(
        container,
        "p",
        data.summary || "No summary available."
    );

    addTextElement(container, "h3", "Warning Signs");

    const redFlags = Array.isArray(data.redFlags)
        ? data.redFlags
        : [];

    const flagList = document.createElement("ul");

    if (redFlags.length === 0) {
        addTextElement(
            flagList,
            "li",
            "No specific warning signs returned."
        );
    } else {
        redFlags.forEach(flag => {
            addTextElement(flagList, "li", String(flag));
        });
    }

    container.appendChild(flagList);

    addTextElement(container, "h3", "Safety Recommendations");

    const recommendations = Array.isArray(data.recommendations)
        ? data.recommendations
        : [];

    const recommendationList = document.createElement("ul");

    if (recommendations.length === 0) {
        addTextElement(
            recommendationList,
            "li",
            "Always verify information independently."
        );
    } else {
        recommendations.forEach(item => {
            addTextElement(recommendationList, "li", String(item));
        });
    }

    container.appendChild(recommendationList);

    if (data.reasoning) {
        addTextElement(container, "h3", "Why this result?");
        addTextElement(container, "p", String(data.reasoning));
    }

    addTextElement(
        container,
        "p",
        "Note: AI assessment is an estimate, not a guarantee of safety."
    );

    if (wrapper) {
        wrapper.classList.remove("hidden");
        wrapper.style.display = "block";
        wrapper.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }
}


// ==========================================
// 6. MESSAGE SCANNER
// ==========================================

const messageInput = document.getElementById("messageInput");
const analyzeBtn = document.getElementById("analyzeBtn");
const clearBtn = document.getElementById("clearBtn");
const charCount = document.getElementById("charCount");
const loading = document.getElementById("loading");
const result = document.getElementById("result");
const resultContent = document.getElementById("resultContent");


if (
    messageInput &&
    analyzeBtn &&
    clearBtn &&
    charCount &&
    loading &&
    result &&
    resultContent
) {

    messageInput.addEventListener("input", () => {
        charCount.textContent =
            `${messageInput.value.length} characters`;
    });

    clearBtn.addEventListener("click", () => {

        messageInput.value = "";
        charCount.textContent = "0 characters";

        result.classList.add("hidden");
        messageInput.focus();
    });

    analyzeBtn.addEventListener("click", async () => {

        const message = messageInput.value.trim();

        if (!message) {
            alert("Please paste a message before analyzing.");
            return;
        }

        if (message.length > 5000) {
            alert("Maximum 5000 characters allowed.");
            return;
        }

        analyzeBtn.disabled = true;

        loading.classList.remove("hidden");
        result.classList.add("hidden");

        startGlobalAnalysis("Message Scanner");

        try {

            const response = await fetch("/api/analyze", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ message })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error || "Message analysis failed."
                );
            }

            displayResults(data, resultContent, result);

            const risk = getRiskLevel(data);

            finishGlobalAnalysis(
                risk,
                data.summary || "Message analysis completed. Review the warning signs and recommendations."
            );

        } catch (error) {

            failGlobalAnalysis(error.message);

            alert(error.message || "Something went wrong.");

        } finally {

            loading.classList.add("hidden");
            analyzeBtn.disabled = false;
        }
    });
}


// ==========================================
// 7. SHARED URL CHECKING FUNCTION
// ==========================================

function inspectUrl(input) {

    let url;

    try {
        url = new URL(input);
    } catch {
        return {
            level: "high",
            warnings: [
                "This does not appear to be a valid web link."
            ]
        };
    }

    if (!["http:", "https:"].includes(url.protocol)) {
        return {
            level: "high",
            warnings: [
                "This link uses an unexpected protocol."
            ]
        };
    }

    const warnings = [];
    const hostname = url.hostname.toLowerCase();

    if (url.protocol !== "https:") {
        warnings.push("The link does not use HTTPS.");
    }

    if (url.username || url.password) {
        warnings.push(
            "The link contains an unusual username or password section."
        );
    }

    if (
        hostname.startsWith("xn--") ||
        hostname.includes(".xn--")
    ) {
        warnings.push(
            "The domain uses encoded characters."
        );
    }

    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(hostname)) {
        warnings.push(
            "The website uses an IP address instead of a normal domain."
        );
    }

    if (hostname.length > 50) {
        warnings.push(
            "The website domain is unusually long."
        );
    }

    if (hostname.split(".").length > 4) {
        warnings.push(
            "The website has many subdomains."
        );
    }

    const shorteners = [
        "bit.ly",
        "tinyurl.com",
        "t.co",
        "is.gd",
        "cutt.ly",
        "shorturl.at"
    ];

    if (shorteners.includes(hostname)) {
        warnings.push(
            "This shortened link hides its final destination."
        );
    }

    const suspiciousWords = [
        "login",
        "verify",
        "urgent",
        "reward",
        "prize",
        "claim",
        "password",
        "bank"
    ];

    const fullLink = (
        url.hostname + url.pathname + url.search
    ).toLowerCase();

    if (suspiciousWords.some(word => fullLink.includes(word))) {
        warnings.push(
            "The link contains words sometimes used in misleading messages."
        );
    }

    let level;

    if (warnings.length >= 3) {
        level = "high";
    } else if (warnings.length > 0) {
        level = "medium";
    } else {
        level = "low";

        warnings.push(
            "This basic check did not find common warning signs."
        );

        warnings.push(
            "This does not prove that the website is genuine or safe."
        );
    }

    return {
        level,
        warnings
    };
}


// ==========================================
// 8. QR CODE SCANNER
// ==========================================

const qrReader = document.getElementById("qr-reader");
const startQrBtn = document.getElementById("startQrBtn");
const stopQrBtn = document.getElementById("stopQrBtn");
const qrFileInput = document.getElementById("qrFileInput");
const qrResult = document.getElementById("qrResult");

let qrScanner = null;
let qrStarting = false;
let qrAlreadyScanned = false;


function showQrResult(value) {

    if (!qrResult) return;

    qrResult.replaceChildren();

    startGlobalAnalysis("QR Code Scanner");

    addTextElement(qrResult, "h3", "QR Code Content");

    let finalRisk = "medium";
    let description = "QR content needs careful review.";

    if (/^upi:\/\/pay\?/i.test(value)) {

        addTextElement(
            qrResult,
            "h3",
            "UPI Payment QR Detected"
        );

        try {

            const params = new URL(value).searchParams;

            const recipient = params.get("pn") || "Not available";
            const upiId = params.get("pa") || "Not available";
            const amount = params.get("am");
            const currency = params.get("cu") || "INR";

            addTextElement(
                qrResult,
                "p",
                `Recipient: ${recipient}`
            );

            addTextElement(
                qrResult,
                "p",
                `UPI ID: ${upiId}`
            );

            addTextElement(
                qrResult,
                "p",
                amount
                    ? `Amount: ${currency} ${amount}`
                    : "Amount: Not specified"
            );

            const warnings = [];

            if (!params.get("pa")) {
                warnings.push("Payment address is missing.");
            }

            if (!params.get("pn")) {
                warnings.push("Recipient name is missing.");
            }

            warnings.forEach(warning => {
                addTextElement(qrResult, "p", warning);
            });

            addTextElement(
                qrResult,
                "p",
                "Verify the recipient and amount in your payment app before approving."
            );

            addTextElement(
                qrResult,
                "p",
                "ScamSense cannot verify whether this UPI ID belongs to the intended merchant."
            );

            finalRisk = "medium";

            description =
                "Payment QR detected. Verify the recipient and payment details independently before approving.";

        } catch (error) {

            addTextElement(
                qrResult,
                "p",
                "Unable to read UPI details."
            );

            finalRisk = "high";
            description = "Unable to interpret the payment QR details.";
        }

    } else {

        addTextElement(qrResult, "p", value);

        if (/^https?:\/\//i.test(value)) {

            addTextElement(
                qrResult,
                "p",
                "Website link detected. Check this link using ScamSense Link Checker before opening it."
            );

            const linkInput = document.getElementById("linkInput");

            if (linkInput) {
                linkInput.value = value;
            }

            const inspection = inspectUrl(value);

            finalRisk = inspection.level;

            description =
                "QR code contains a website link. " +
                inspection.warnings.join(" ");

            addTextElement(qrResult, "h3", "QR Link Warning Signs");

            const warningList = document.createElement("ul");

            inspection.warnings.forEach(warning => {
                addTextElement(warningList, "li", warning);
            });

            qrResult.appendChild(warningList);

        } else {

            addTextElement(
                qrResult,
                "p",
                "Review this QR content carefully before using it."
            );

            finalRisk = "low";

            description =
                "No obvious website or payment pattern was detected. The QR content has not been independently verified.";
        }
    }

    const copyButton = addTextElement(
        qrResult,
        "button",
        "Copy Content"
    );

    copyButton.addEventListener("click", async () => {

        try {
            await navigator.clipboard.writeText(value);
            alert("QR content copied successfully.");

        } catch {
            alert("Unable to copy QR content.");
        }
    });

    finishGlobalAnalysis(finalRisk, description);
}


// START CAMERA

if (startQrBtn) {

    startQrBtn.addEventListener("click", async () => {

        if (qrStarting) return;

        if (!qrReader) {
            alert("QR camera area is missing from the page.");
            return;
        }

        if (!window.Html5Qrcode) {
            alert("QR library not loaded. Check internet and refresh.");
            return;
        }

        if (!navigator.mediaDevices?.getUserMedia) {
            alert(
                "Camera unavailable. Open ScamSense using http://localhost:3000."
            );
            return;
        }

        qrStarting = true;
        qrAlreadyScanned = false;
        startQrBtn.disabled = true;

        try {

            qrScanner = new Html5Qrcode("qr-reader");

            await qrScanner.start(
                { facingMode: "environment" },
                {
                    fps: 10,
                    qrbox: {
                        width: 250,
                        height: 250
                    }
                },

                async (decodedText) => {

                    if (qrAlreadyScanned) return;

                    qrAlreadyScanned = true;

                    showQrResult(decodedText);

                    if (qrScanner) {

                        try {
                            await qrScanner.stop();
                            await qrScanner.clear();

                        } catch (error) {
                            console.error("QR stop error:", error);
                        }

                        qrScanner = null;
                    }

                    startQrBtn.disabled = false;

                    if (stopQrBtn) {
                        stopQrBtn.disabled = true;
                    }
                },

                () => {}
            );

            if (stopQrBtn) {
                stopQrBtn.disabled = false;
            }

        } catch (error) {

            console.error("QR camera error:", error);

            alert(
                "Unable to start camera. Allow camera access in Chrome and close other apps using the camera."
            );

            if (qrScanner) {

                try {
                    await qrScanner.clear();

                } catch (clearError) {
                    console.error(clearError);
                }
            }

            qrScanner = null;
            startQrBtn.disabled = false;

            if (stopQrBtn) {
                stopQrBtn.disabled = true;
            }

        } finally {

            qrStarting = false;
        }
    });
}


// STOP CAMERA

if (stopQrBtn) {

    stopQrBtn.addEventListener("click", async () => {

        if (qrScanner) {

            try {
                await qrScanner.stop();
                await qrScanner.clear();

            } catch (error) {
                console.error("QR stop error:", error);
            }

            qrScanner = null;
        }

        if (startQrBtn) {
            startQrBtn.disabled = false;
        }

        stopQrBtn.disabled = true;
    });
}


// UPLOAD QR IMAGE

if (qrFileInput) {

    qrFileInput.addEventListener("change", async () => {

        const file = qrFileInput.files[0];

        if (!file) return;

        if (!window.Html5Qrcode) {
            alert("QR library not loaded.");
            return;
        }

        if (!qrReader) {
            alert("QR reader area is missing.");
            return;
        }

        const scanner = new Html5Qrcode("qr-reader");

        try {

            const decodedText = await scanner.scanFile(file, true);

            showQrResult(decodedText);

        } catch (error) {

            console.error("QR image error:", error);

            alert(
                "No readable QR code found. Try another clear QR image."
            );

        } finally {

            try {
                await scanner.clear();

            } catch (error) {
                console.error(error);
            }

            qrFileInput.value = "";
        }
    });
}


// ==========================================
// 9. LINK CHECKER
// ==========================================

const linkInput = document.getElementById("linkInput");
const scanLinkBtn = document.getElementById("scanLinkBtn");
const linkResult = document.getElementById("linkResult");


function showLinkResult(level, warnings) {

    if (!linkResult) return;

    linkResult.replaceChildren();

    addTextElement(
        linkResult,
        "h3",
        `Link Check: ${level}`
    );

    const list = document.createElement("ul");

    warnings.forEach(warning => {
        addTextElement(list, "li", warning);
    });

    linkResult.appendChild(list);
}


if (linkInput && scanLinkBtn && linkResult) {

    scanLinkBtn.addEventListener("click", () => {

        const input = linkInput.value.trim();

        linkResult.replaceChildren();

        if (!input) {
            alert("Please enter a link to check.");
            return;
        }

        startGlobalAnalysis("Link Checker");

        const inspection = inspectUrl(input);

        showLinkResult(
            inspection.level.toUpperCase(),
            inspection.warnings
        );

        finishGlobalAnalysis(
            inspection.level,
            inspection.warnings.join(" ")
        );
    });
}


// ==========================================
// 10. IMAGE ANALYZER
// ==========================================

const imageInput = document.getElementById("imageInput");
const imagePreviewContainer = document.getElementById("imagePreviewContainer");
const imagePreview = document.getElementById("imagePreview");
const analyzeImageBtn = document.getElementById("analyzeImageBtn");
const imageResult = document.getElementById("imageResult");

let selectedImage = null;
let previewUrl = null;


if (
    imageInput &&
    imagePreviewContainer &&
    imagePreview &&
    analyzeImageBtn &&
    imageResult
) {

    imageInput.addEventListener("change", () => {

        const file = imageInput.files[0];

        imageResult.replaceChildren();

        selectedImage = null;
        analyzeImageBtn.disabled = true;

        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
            previewUrl = null;
        }

        if (!file) {
            imagePreviewContainer.style.display = "none";
            return;
        }

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {

            alert("Please select a JPG, PNG or WEBP image.");

            imageInput.value = "";
            imagePreviewContainer.style.display = "none";

            return;
        }

        if (file.size > 5 * 1024 * 1024) {

            alert("Please select an image smaller than 5 MB.");

            imageInput.value = "";
            imagePreviewContainer.style.display = "none";

            return;
        }

        selectedImage = file;

        previewUrl = URL.createObjectURL(file);

        imagePreview.src = previewUrl;

        imagePreviewContainer.style.display = "block";

        analyzeImageBtn.disabled = false;
    });


    analyzeImageBtn.addEventListener("click", async () => {

        if (!selectedImage) {
            alert("Please upload an image first.");
            return;
        }

        analyzeImageBtn.disabled = true;
        analyzeImageBtn.textContent = "Analyzing...";

        imageResult.textContent =
            "Gemini AI is analyzing your image...";

        startGlobalAnalysis("Image Analyzer");

        try {

            const formData = new FormData();

            formData.append("image", selectedImage);

            const response = await fetch("/api/analyze-image", {
                method: "POST",
                body: formData
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error || "Image analysis failed."
                );
            }

            displayResults(data, imageResult);

            const risk = getRiskLevel(data);

            finishGlobalAnalysis(
                risk,
                data.summary || "Image analysis completed. Review the warning signs and recommendations."
            );

        } catch (error) {

            imageResult.textContent =
                error.message || "Unable to analyze image.";

            failGlobalAnalysis(error.message);

        } finally {

            analyzeImageBtn.disabled = false;
            analyzeImageBtn.textContent = "Analyze Image";
        }
    });
}


// ==========================================
// 11. INITIAL SETTINGS
// ==========================================

if (stopQrBtn) {
    stopQrBtn.disabled = true;
}

if (analyzeImageBtn) {
    analyzeImageBtn.disabled = true;
}

console.log("ScamSense AI JavaScript loaded successfully.");


// ==========================================
// 12. LOGIN AND REGISTRATION
// ==========================================

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

const loginMessage = document.getElementById("loginMessage");
const registerMessage = document.getElementById("registerMessage");


// LOGIN

if (loginForm) {

    loginForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const email = document.getElementById("loginEmail").value.trim();
        const password = document.getElementById("loginPassword").value;

        loginMessage.textContent = "Logging in...";
        loginMessage.style.color = "#60a5fa";

        try {

            const response = await fetch("/api/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || data.error || "Login failed."
                );
            }

            loginMessage.textContent = "Login successful!";
            loginMessage.style.color = "#22c55e";

            loginForm.reset();

            window.openScamSenseDashboard();

        } catch (error) {

            loginMessage.textContent = error.message;
            loginMessage.style.color = "#ef4444";
        }
    });
}


// REGISTER

if (registerForm) {

    registerForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const name = document.getElementById("registerName").value.trim();
        const email = document.getElementById("registerEmail").value.trim();
        const password = document.getElementById("registerPassword").value;

        registerMessage.textContent = "Creating your account...";
        registerMessage.style.color = "#60a5fa";

        try {

            const response = await fetch("/api/auth/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify({ name, email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || data.error || "Registration failed."
                );
            }

            registerMessage.textContent =
                "Account created successfully! Please login.";

            registerMessage.style.color = "#22c55e";

            registerForm.reset();

            setTimeout(function () {

                document.getElementById("registerCard")?.classList.add("hidden");
                document.getElementById("loginCard")?.classList.remove("hidden");

                if (loginMessage) {
                    loginMessage.textContent =
                        "Your account is ready. Please login.";

                    loginMessage.style.color = "#22c55e";
                }

            }, 1200);

        } catch (error) {

            registerMessage.textContent = error.message;
            registerMessage.style.color = "#ef4444";
        }
    });
}

console.log("ScamSense AI authentication loaded.");


// ==========================================
// 13. WORKING LOGOUT
// ==========================================

const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {

    logoutBtn.addEventListener("click", async function () {

        const confirmLogout = confirm(
            "Are you sure you want to logout?"
        );

        if (!confirmLogout) {
            return;
        }

        logoutBtn.disabled = true;
        logoutBtn.textContent = "Logging out...";

        try {

            const response = await fetch("/api/auth/logout", {
                method: "POST",
                credentials: "include"
            });

            if (!response.ok) {
                throw new Error("Unable to logout. Please try again.");
            }

            // STOP QR CAMERA

            if (qrScanner) {

                try {
                    await qrScanner.stop();
                    await qrScanner.clear();

                } catch (error) {
                    console.log("QR camera already stopped.");
                }

                qrScanner = null;
            }

            // HIDE DASHBOARD AND LANDING PAGE

            document.getElementById("mainApp")?.classList.add("hidden");
            document.getElementById("welcomeScreen")?.classList.add("hidden");

            // SHOW AUTHENTICATION SCREEN

            document.getElementById("authScreen")?.classList.remove("hidden");

            // SHOW LOGIN FORM

            document.getElementById("loginCard")?.classList.remove("hidden");

            // HIDE REGISTRATION FORM

            document.getElementById("registerCard")?.classList.add("hidden");

            // CLEAR FORMS

            loginForm?.reset();
            registerForm?.reset();

            if (loginMessage) {
                loginMessage.textContent =
                    "You have logged out successfully.";

                loginMessage.style.color = "#22c55e";
            }

            if (registerMessage) {
                registerMessage.textContent = "";
            }

            // RESET LOGOUT BUTTON

            logoutBtn.disabled = false;
            logoutBtn.textContent = "↪ Logout";

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });

        } catch (error) {

            alert(error.message || "Logout failed. Please try again.");

            logoutBtn.disabled = false;
            logoutBtn.textContent = "↪ Logout";
        }
    });
}

console.log("ScamSense AI logout functionality loaded.");
