document.addEventListener("DOMContentLoaded", function () {
  // Form state
  let currentStep = 1;
  const totalSteps = 4;
  const formData = {};

  // DOM elements
  const progressBar = document.getElementById("progress");
  const steps = document.querySelectorAll(".step");
  const formSteps = document.querySelectorAll(".form-step");
  const autosaveNotice = document.getElementById("autosaveNotice");

  // Load saved data if available
  loadSavedData();
  updateProgressBar();

  // Navigation buttons
  document
    .getElementById("next1")
    .addEventListener("click", () => validateAndGoToStep(2));
  document
    .getElementById("next2")
    .addEventListener("click", () => validateAndGoToStep(3));
  document
    .getElementById("next3")
    .addEventListener("click", () => validateAndGoToStep(4));

  document.getElementById("prev2").addEventListener("click", () => goToStep(1));
  document.getElementById("prev3").addEventListener("click", () => goToStep(2));
  document.getElementById("prev4").addEventListener("click", () => goToStep(3));

  document.getElementById("submitForm").addEventListener("click", submitForm);

  // Input event listeners for validation and autosave
  document.querySelectorAll("input, select, textarea").forEach((input) => {
    input.addEventListener("input", function () {
      validateField(this);
      saveFormData();
      showAutosaveNotice();
    });

    input.addEventListener("change", function () {
      validateField(this);
      saveFormData();
      showAutosaveNotice();
    });
  });

  // Functions
  function validateAndGoToStep(step) {
    if (validateStep(currentStep)) {
      goToStep(step);
    }
  }

  function goToStep(step) {
    // Hide current step
    document.getElementById(`step${currentStep}`).classList.remove("active");

    // Update current step
    currentStep = step;

    // Show new step
    document.getElementById(`step${currentStep}`).classList.add("active");

    // Update progress bar
    updateProgressBar();

    // Update step indicators
    updateStepIndicators();

    // If going to review step, update summary
    if (currentStep === 4) {
      updateSummary();
    }
  }

  function updateProgressBar() {
    const progressPercentage = ((currentStep - 1) / (totalSteps - 1)) * 100;
    progressBar.style.width = `${progressPercentage}%`;
  }

  function updateStepIndicators() {
    steps.forEach((step, index) => {
      const stepNumber = parseInt(step.getAttribute("data-step"));

      if (stepNumber < currentStep) {
        step.classList.add("completed");
        step.classList.remove("active");
      } else if (stepNumber === currentStep) {
        step.classList.add("active");
        step.classList.remove("completed");
      } else {
        step.classList.remove("active", "completed");
      }
    });
  }

  function validateStep(step) {
    let isValid = true;

    if (step === 1) {
      isValid =
        validateField(document.getElementById("firstName")) &&
        validateField(document.getElementById("lastName")) &&
        validateField(document.getElementById("dateOfBirth"));
    } else if (step === 2) {
      isValid =
        validateField(document.getElementById("email")) &&
        validateField(document.getElementById("phone"));
    }

    return isValid;
  }

  function validateField(field) {
    const errorElement = document.getElementById(`${field.id}Error`);

    if (field.hasAttribute("required") && !field.value.trim()) {
      showError(
        field,
        errorElement,
        `${field.previousElementSibling.textContent} is required`
      );
      return false;
    }

    if (field.type === "email" && field.value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(field.value)) {
        showError(field, errorElement, "Please enter a valid email address");
        return false;
      }
    }

    if (field.id === "phone" && field.value) {
      const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
      if (!phoneRegex.test(field.value.replace(/\D/g, ""))) {
        showError(field, errorElement, "Please enter a valid phone number");
        return false;
      }
    }

    hideError(field, errorElement);
    return true;
  }

  function showError(field, errorElement, message) {
    field.style.borderColor = "var(--error-color)";
    errorElement.textContent = message;
    errorElement.style.display = "block";
  }

  function hideError(field, errorElement) {
    field.style.borderColor = "#ced4da";
    errorElement.style.display = "none";
  }

  function saveFormData() {
    // Save all form data to localStorage
    const formElements = document.querySelectorAll("input, select, textarea");
    formElements.forEach((element) => {
      if (element.type === "checkbox") {
        if (element.checked) {
          formData[element.name] = formData[element.name]
            ? [...formData[element.name], element.value]
            : [element.value];
        } else {
          formData[element.name] = formData[element.name]
            ? formData[element.name].filter((val) => val !== element.value)
            : [];
        }
      } else {
        formData[element.name] = element.value;
      }
    });

    // Also save current step
    formData.currentStep = currentStep;

    localStorage.setItem("multiStepFormData", JSON.stringify(formData));
  }

  function loadSavedData() {
    const savedData = localStorage.getItem("multiStepFormData");

    if (savedData) {
      const parsedData = JSON.parse(savedData);

      // Restore form values
      Object.keys(parsedData).forEach((key) => {
        if (key !== "currentStep") {
          const element = document.querySelector(`[name="${key}"]`);
          if (element) {
            if (element.type === "checkbox") {
              const values = Array.isArray(parsedData[key])
                ? parsedData[key]
                : [parsedData[key]];
              element.checked = values.includes(element.value);
            } else {
              element.value = parsedData[key];
            }
          }
        }
      });

      // Restore current step if needed
      if (parsedData.currentStep && parsedData.currentStep > 1) {
        goToStep(parsedData.currentStep);
      }
    }
  }

  function showAutosaveNotice() {
    autosaveNotice.style.display = "block";
    setTimeout(() => {
      autosaveNotice.style.display = "none";
    }, 3000);
  }

  function updateSummary() {
    // Personal information
    const firstName = document.getElementById("firstName").value;
    const lastName = document.getElementById("lastName").value;
    const dateOfBirth = document.getElementById("dateOfBirth").value;

    document.getElementById("summary-personal").innerHTML = `
            <div><strong>Name:</strong> ${firstName} ${lastName}</div>
            <div><strong>Date of Birth:</strong> ${dateOfBirth}</div>
        `;

    // Contact details
    const email = document.getElementById("email").value;
    const phone = document.getElementById("phone").value;
    const address = document.getElementById("address").value;

    document.getElementById("summary-contact").innerHTML = `
            <div><strong>Email:</strong> ${email}</div>
            <div><strong>Phone:</strong> ${phone}</div>
            <div><strong>Address:</strong> ${address || "Not provided"}</div>
        `;

    // Preferences
    const newsletter = document.getElementById("newsletter").value;
    const communication = document.getElementById("communication").value;

    const interestCheckboxes = document.querySelectorAll(
      'input[name="interests"]:checked'
    );
    const interests =
      Array.from(interestCheckboxes)
        .map((cb) => cb.value)
        .join(", ") || "None selected";

    document.getElementById("summary-preferences").innerHTML = `
            <div><strong>Newsletter:</strong> ${
              newsletter === "yes" ? "Yes" : "No"
            }</div>
            <div><strong>Communication Method:</strong> ${communication}</div>
            <div><strong>Interests:</strong> ${interests}</div>
        `;
  }

  function submitForm() {
    // In a real application, you would send the data to a server here
    // For this demo, we'll just show the success message

    // Hide current step
    document.getElementById(`step${currentStep}`).classList.remove("active");

    // Show success message
    document.getElementById("success").classList.add("active");

    // Clear saved data
    localStorage.removeItem("multiStepFormData");

    // Update progress to 100%
    progressBar.style.width = "100%";

    // Update step indicators to show all completed
    steps.forEach((step) => {
      step.classList.add("completed");
      step.classList.remove("active");
    });
  }
});
