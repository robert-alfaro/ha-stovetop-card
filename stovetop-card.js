class StoveTopCard extends HTMLElement {
  set hass(hass) {
    if (!this.card) {
      this.innerHTML = "";

      const cardTitle = this.config.title || "Stovetop";

      this.card = document.createElement("ha-card");
      this.card.header = cardTitle;

      this.content = document.createElement("div");
      this.content.style.position = "relative";
      this.content.style.height = "224px";
      this.content.style.display = "flex";
      this.content.style.alignItems = "center";
      this.content.style.justifyContent = "center";
      this.card.appendChild(this.content);
      this.appendChild(this.card);

      // Add the status text and dot in the bottom-right corner if enabled
      const cooktopStatusEntity = hass.states[this.config.cooktop_status];
      const isCooktopOn = cooktopStatusEntity && cooktopStatusEntity.state === "on";
      const isDarkMode = window.matchMedia("(prefers-color-scheme: dark)").matches;

      const showStatusIcon = this.config.show_status_icon ?? !!this.config.cooktop_status; // Default `true` if `cooktop_status` is set
      const statusText = this.config.status_text || "ON"; // Default to "ON"

      if (showStatusIcon || statusText) {
        const statusContainer = document.createElement("div");
        statusContainer.style.position = "absolute";
        statusContainer.style.bottom = "10px";
        statusContainer.style.right = "10px";
        statusContainer.style.display = "flex";
        statusContainer.style.alignItems = "center";
        statusContainer.style.fontSize = "14px";
        statusContainer.style.cursor = "pointer"; // Indicate interactivity

        // Adjust the text color based on light/dark mode
        statusContainer.style.color = isDarkMode ? "#999" : "#444";

        // Attach click listener to open more-info for the cooktop_status entity
        if (this.config.cooktop_status) {
          statusContainer.addEventListener("click", () => {
            const event = new Event("hass-more-info", { bubbles: true, composed: true });
            event.detail = { entityId: this.config.cooktop_status };
            this.dispatchEvent(event);
          });
        }

        // Show the status text if configured
        if (statusText) {
          const statusTextNode = document.createElement("h5");
          statusTextNode.innerText = statusText; // Use the configured status_text
          statusTextNode.style.margin = "0";
          statusTextNode.style.padding = "0";
          statusTextNode.style.fontWeight = "normal";
          statusContainer.appendChild(statusTextNode);
        }

        // Show the glossy dot if enabled
        if (showStatusIcon) {
          const statusDot = document.createElement("span");
          statusDot.className = "dot";
          statusDot.style.height = "15px";
          statusDot.style.width = "15px";
          statusDot.style.borderRadius = "50%";
          statusDot.style.display = "inline-block";
          statusDot.style.position = "relative";
          statusDot.style.marginLeft = "6px";
          statusDot.style.boxShadow = "0 1px 4px rgba(0, 0, 0, 0.3)"; // Soft shadow for depth

          // Set the color of the dot based on the status
          statusDot.style.background = isCooktopOn
              ? "radial-gradient(circle at top left, #ff7f7f, #ee0000)"
              : "radial-gradient(circle at top left, #bbbbbb, #888888)";

          statusContainer.appendChild(statusDot);
        }

        this.card.appendChild(statusContainer);
      }
    }

    this.content.innerHTML = "";

    const burners = this.config.burners || [];
    const positions = {
      LF: { top: "50%", left: "15%" },
      LR: { top: "0%", left: "15%" },
      RF: { top: "37%", right: "21%" },
      RR: { top: "0%", right: "15%" },
      C: { top: "1%", left: "50%", transform: "translateX(-50%)" },
    };

    const isDarkMode = window.matchMedia("(prefers-color-scheme: dark)").matches;

    burners.forEach((burner) => {
      const powerEntity = hass.states[burner.power];
      const onEntity = hass.states[burner.on];

      const power = powerEntity ? parseInt(powerEntity.state, 10) || 0 : 0;
      const isOn = onEntity && onEntity.state === "on";
      const size = burner.size || 50;
      const isCenter = burner.name === "C";
      const hideName = burner.hide_name || false;

      const burnerEl = document.createElement("div");

      burnerEl.style.position = "absolute";
      burnerEl.style.width = `${size}px`;
      burnerEl.style.height = `${size}px`;
      burnerEl.style.borderRadius = "50%";
      burnerEl.style.display = "flex";
      burnerEl.style.justifyContent = "center";
      burnerEl.style.alignItems = "center";
      burnerEl.style.fontSize = "14px";
      burnerEl.style.fontWeight = "bold";

      // Adjust colors based on light/dark mode
      burnerEl.style.color = isOn
          ? (isDarkMode ? "#fff" : "#222")
          : (isDarkMode ? "#777" : "#999");
      burnerEl.style.backgroundColor = isOn
          ? (isDarkMode ? "#333" : "#ddd")
          : (isDarkMode ? "#444" : "#f5f5f5");

      // Intense border glow effect (if the burner is on)
      const glowIntensity = power / 10.0;
      burnerEl.style.boxShadow = isOn
          ? `0 0 6px 3px rgba(255, 165, 0, ${glowIntensity})`
          : "none";

      // Adjusting the border based on mode
      burnerEl.style.border = isCenter
          ? `2px solid ${isDarkMode ? "#777" : "#ccc"}`
          : `3px solid ${isDarkMode ? "#777" : "#ccc"}`;

      // Set positioning
      const position = positions[burner.name] || positions.C;
      burnerEl.style.top = position.top;
      burnerEl.style.left = position.left;
      burnerEl.style.right = position.right || "auto";
      burnerEl.style.transform = position.transform || "none";

      const displayText = isOn && !hideName
          ? `${power}%`
          : (hideName ? "" : burner.name);
      burnerEl.innerText = displayText;

      // Attach click handler to open more-info for the power entity
      if (powerEntity) {
        burnerEl.style.cursor = "pointer"; // Indicate clickability
        burnerEl.addEventListener("click", () => {
          const event = new Event("hass-more-info", { bubbles: true, composed: true });
          event.detail = { entityId: burner.power };
          this.dispatchEvent(event);
        });
      }

      this.content.appendChild(burnerEl);
    });
  }

  setConfig(config) {
    this.config = config;
  }

  getCardSize() {
    return 3;
  }
}

customElements.define("stovetop-card", StoveTopCard);