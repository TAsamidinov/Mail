document.addEventListener('DOMContentLoaded', function() {
  document.querySelector('#inbox').addEventListener('click', () => load_mailbox('inbox'));
  document.querySelector('#sent').addEventListener('click', () => load_mailbox('sent'));
  document.querySelector('#archived').addEventListener('click', () => load_mailbox('archive'));
  document.querySelector('#compose').addEventListener('click', compose_email);

  load_mailbox('inbox');

  document.querySelector('#compose-form').onsubmit = function(event) {
    event.preventDefault();
 
    const recipients = document.querySelector('#compose-recipients').value;
    const subject = document.querySelector('#compose-subject').value;
    const body = document.querySelector('#compose-body').value;

    fetch('/emails', {
        method: 'POST',
        body: JSON.stringify({
            recipients: recipients,
            subject: subject,
            body: body
        })
    })
    .then(response => response.json())
    .then(result => {
      console.log(result);  
    
      if (result.error) {
        alert("Error: " + result.error); 
      } else {
        alert(result.message);           
        load_mailbox('sent');         
      }
    });
  };

  document.querySelectorAll('button').forEach(button => {
    button.onclick = function() {
      const section = this.id;
      history.pushState({section: section}, '', `${section}`);
      showSection(section);
    }
  });
});
window.onscroll = () => {
  if (window.innerHeight + window.scrollY >= document.body.offsetHeight) {
    document.querySelector('body').style.backgroundColor = 'black';
  }
  else {
    document.querySelector('body').style.backgroundColor = 'white';
  }
}
window.onpopstate = function(event) {
  if (!event.state) load_mailbox('inbox');

  const { section, pagee } = event.state;
  console.log("Popstate:", section, pagee);

  if (pagee) {
    render_Email(pagee);
    return;
  }
  else if (section) {
    showSection(section);
  }
  else {
    
  }
};
function showSection(section) {
  if (section === 'inbox' || section === 'sent' || section === 'archived') {
    load_mailbox(section === 'archived' ? 'archive' : section);
  }
  else if (section === 'compose') {
    compose_email();
  }
}


function render_Email(email_id) {
  fetch(`/emails/${email_id}`)
    .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(email => {

      document.querySelector('#emails-view').style.display = 'none';
      document.querySelector('#compose-view').style.display = 'none';
      const emailView = document.querySelector('#email-view');
      emailView.style.display = 'block';

      emailView.innerHTML = `
        <h3>${email.subject}</h3>
        <p><strong>From:</strong> ${email.sender}</p>
        <p><strong>To:</strong> ${email.recipients.join(', ')}</p>
        <p><strong>Timestamp:</strong> ${email.timestamp}</p>
        <hr>
        <pre id="email-body" style="white-space:pre-wrap; margin:0;"></pre>
        <hr>
        <button class="btn btn-sm btn-outline-primary" id="reply-btn" type="button">Reply</button>
      `;

      emailView.querySelector('#email-body').textContent = email.body;

      emailView.querySelector('#reply-btn').onclick = () => {
        compose_email();
      
        document.querySelector('#compose-recipients').value = email.sender;
        document.querySelector('#compose-subject').value =
          email.subject.startsWith('Re:') ? email.subject : `Re: ${email.subject}`;
      
        const quoted = (email.body || '')
          .split('\n')
          .map(line => `> ${line}`)
          .join('\n');
      
        const marker = '[Your reply above this line]';
        const divider = '-------------------------';
      
        const template =
          `${marker}\n` +                 
          `${divider}\n` +
          `On ${email.timestamp}, ${email.sender} wrote:\n` +
          `${quoted}\n`;
      
        const textarea = document.querySelector('#compose-body');
        textarea.value = template;
      
        textarea.focus();
        textarea.setSelectionRange(0, 0);
      
        attachComposeSubmitHandler();
      };

      if (!email.read) {
        fetch(`/emails/${email_id}`, { method: 'PUT', body: JSON.stringify({ read: true }) });
      }
    })
    .catch(err => console.error('render_Email failed:', err));
}

function compose_email() {
  document.querySelector('#emails-view').style.display = 'none';
  document.querySelector('#compose-view').style.display = 'block';
  document.querySelector('#email-view').style.display = 'none';

  document.querySelector('#compose-recipients').value = '';
  document.querySelector('#compose-subject').value = '';
  document.querySelector('#compose-body').value = '';
}

function load_mailbox(mailbox) {
  document.querySelector('#emails-view').style.display = 'block';
  document.querySelector('#compose-view').style.display = 'none';
  document.querySelector('#email-view').style.display = 'none';

  document.querySelector('#emails-view').innerHTML = `
    <h3 style="
      font-size: 1.6em;
      font-weight: 600;
      color: #333;
      margin-bottom: 15px;
      padding-bottom: 5px;
    ">
      ${mailbox.charAt(0).toUpperCase() + mailbox.slice(1)}
    </h3>
  `;

  fetch('/emails/' + mailbox)
  .then(response => response.json())
  .then(emails => {
    emails.forEach(email => {
      const archiveButton = document.createElement('button');
      const emailElement = document.createElement('div');
      emailElement.className = 'email-item';
      emailElement.style.backgroundColor = email.read ? '#f2f2f2' : '#ffffff';
      emailElement.style.padding = '12px 15px';
      emailElement.style.marginBottom = '10px';
      emailElement.style.borderRadius = '8px';
      emailElement.style.cursor = 'pointer';
      emailElement.style.display = 'flex';
      emailElement.style.justifyContent = 'space-between';
      emailElement.style.alignItems = 'center';
      emailElement.style.boxShadow = '0 1px 3px rgba(0,0,0,0.3)';


      emailElement.addEventListener('click', () => {
        const pagee = email.id;
        window.location.hash = `email-${pagee}`;

        render_Email(email.id);
      });
      
      const content = document.createElement('div');
      content.className = 'content-item';
      content.innerHTML = `
        <div>
          <strong>${email.sender}</strong>
          <span> ${email.subject}</span>
        </div>
        <span class="date" >${email.timestamp}</span>
      `;

      if (mailbox === 'inbox' || mailbox === 'archive') {
        
        archiveButton.textContent = email.archived ? 'Unarchive' : 'Archive';
        archiveButton.className = 'btn btn-sm btn-outline-dark';
        archiveButton.style.marginLeft = '10px';

        archiveButton.addEventListener('click', (event) => {
          event.stopPropagation();
          const element = event.target;

          fetch(`/emails/${email.id}`, {
            method: 'PUT',
            body: JSON.stringify({ archived: !email.archived })
          })
          .then(() => {
            emailElement.classList.add('archiving'); 
            emailElement.addEventListener('animationend', () => {
              emailElement.remove();
            }, { once: true });
          });
        });
      }
      

      emailElement.appendChild(content);
      if (mailbox === 'inbox' || mailbox === 'archive') emailElement.appendChild(archiveButton);

      document.querySelector('#emails-view').appendChild(emailElement);
    });
  });
}
window.addEventListener('hashchange', () => { // CHANGED
  const match = window.location.hash.match(/^#email-(\d+)/);
  if (match) {
    render_Email(Number(match[1]));
    document.querySelector('#emails-view').style.display = 'none';
    document.querySelector('#compose-view').style.display = 'none';
    document.querySelector('#email-view').style.display = 'block';
  }
});




