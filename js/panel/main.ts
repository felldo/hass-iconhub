import { LitElement, html, css, PropertyValues } from "lit";
import { customElement, property } from "lit/decorators.js";
import { loadConfigDashboard } from "../helpers.js";
import { localize } from "../localize";

import "./download-card";
import "./select-set-card";

loadConfigDashboard();

@customElement("iconhub-panel")
class IconHubPanel extends LitElement {
  @property() hass;
  @property() narrow;
  @property() connection;

  @property() sets;
  @property() error?: string;

  async _get_sets() {
    this.sets = null;
    this.error = undefined;
    this.requestUpdate();
    try {
      this.sets = await this.hass.connection.sendMessagePromise({
        type: "iconhub/sets",
      });
    } catch (err) {
      this.error = err?.message ?? String(err);
    }
  }

  _clear() {
    this.sets = null;
  }

  protected firstUpdated(_changedProperties: PropertyValues): void {
    this._get_sets();
  }

  protected render() {
    return html`
      <ha-top-app-bar-fixed>
        <ha-menu-button
          slot="navigationIcon"
          .hass=${this.hass}
          .narrow=${this.narrow}
        ></ha-menu-button>
        <div slot="title">${localize(this.hass, "panel_title")}</div>

        <ha-config-section .narrow=${this.narrow} full-width>
          <iconhub-download-card
            .hass=${this.hass}
            @reload=${() => this._get_sets()}
            @clear=${() => this._clear()}
          >
          </iconhub-download-card>
          ${this.sets
            ? html`
                <iconhub-select-set-card
                  .hass=${this.hass}
                  .sets=${this.sets}
                ></iconhub-select-set-card>
              `
            : html`<ha-card outlined
                ><div class="card-content">
                  ${this.error
                    ? html`<ha-alert
                        alert-type="error"
                        title=${localize(this.hass, "sets.load_failed")}
                      >
                        ${this.error}
                      </ha-alert>`
                    : html`<p>${localize(this.hass, "loading")}</p>`}
                </div></ha-card
              >`}
        </ha-config-section>
      </ha-top-app-bar-fixed>
    `;
  }

  static get styles() {
    return [
      ...((customElements.get("ha-config-dashboard") as any)?.styles ?? []),
      css`
        :host {
          --app-header-background-color: var(--sidebar-background-color);
          --app-header-text-color: var(--sidebar-text-color);
          --app-header-border-bottom: 1px solid var(--divider-color);
          --ha-card-border-radius: var(--ha-config-card-border-radius, 8px);
        }
        ha-config-section {
          padding: 16px 0;
          direction: ltr;
        }
        a {
          color: var(--primary-text-color);
          text-decoration: none;
        }

        .card-header {
          display: flex;
          justify-content: space-between;
        }
        ha-textfield {
          width: 250px;
          display: block;
          margin-top: 8px;
        }
      `,
    ];
  }
}
