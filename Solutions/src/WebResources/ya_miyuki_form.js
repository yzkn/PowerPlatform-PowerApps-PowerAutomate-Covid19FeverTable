// 検温表のフォーム: 記録日と測定者の初期値を設定し、注意が必要な記録であることを表示する。
// 注意の条件は、フロー「体調の注意の通知」とビュー「注意が必要な記録」にもある。変えるときは、すべて直す。
var MiyukiForm = window.MiyukiForm || {};
window.MiyukiForm = MiyukiForm;

(function () {
  "use strict";
  const FEVER = 37.5;
  const SYMPTOMS = ["ya_anosmia", "ya_cough", "ya_dysgeusia", "ya_malaise", "ya_suffocation"];
  const NOTICE_ID = "ya_attention";
  const CREATE = 1;

  function showAttention(form) {
    const temperature = form.getAttribute("ya_bodytemperature").getValue();
    const symptom = SYMPTOMS.some((name) => form.getAttribute(name).getValue() === true);
    form.ui.clearFormNotification(NOTICE_ID);
    if ((temperature !== null && temperature >= FEVER) || symptom) {
      form.ui.setFormNotification(`${FEVER} 度以上の体温、または症状があります。記録を保存すると、担当者に通知されます。`, "WARNING", NOTICE_ID);
    }
  }

  // 記録を見られるのは所有者と管理者だけなので、測定者を所有者にする
  function setOwner(form) {
    const person = form.getAttribute("ya_measuredby").getValue();
    if (person) {
      form.getAttribute("ownerid").setValue(person);
    }
  }

  function setDefaults(form) {
    const date = form.getAttribute("ya_measuredon");
    const person = form.getAttribute("ya_measuredby");
    if (date.getValue() === null) {
      date.setValue(new Date());
    }
    if (person.getValue() === null) {
      const user = Xrm.Utility.getGlobalContext().userSettings;
      person.setValue([{ id: user.userId, name: user.userName, entityType: "systemuser" }]);
    }
  }

  MiyukiForm.onLoad = function (context) {
    const form = context.getFormContext();
    if (form.ui.getFormType() === CREATE) {
      setDefaults(form);
    }
    form.getAttribute("ya_measuredby").addOnChange(() => setOwner(form));
    ["ya_bodytemperature", ...SYMPTOMS].forEach((name) => form.getAttribute(name).addOnChange(() => showAttention(form)));
    showAttention(form);
  };
})();
