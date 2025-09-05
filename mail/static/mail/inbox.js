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
});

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
        document.querySelector('#compose-body').value =
          `On ${email.timestamp}, ${email.sender} wrote:\n${email.body}\n\n`;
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

  document.querySelector('#emails-view').innerHTML = `<h3>${mailbox.charAt(0).toUpperCase() + mailbox.slice(1)}</h3>`;

  fetch('/emails/' + mailbox)
  .then(response => response.json())
  .then(emails => {
    emails.forEach(email => {
      const archiveButton = document.createElement('button');
      const emailElement = document.createElement('div');
      emailElement.className = 'email-item';
      emailElement.style.backgroundColor = email.read ? 'gray' : 'white';
      emailElement.style.padding = '10px';
      emailElement.style.marginBottom = '10px';
      emailElement.style.cursor = 'pointer';

      emailElement.addEventListener('click', () => render_Email(email.id));

      const content = document.createElement('div');
      content.innerHTML = `
        <strong>${email.sender}</strong> <==|==> ${email.subject} <==|==> 
        <span class="date">${email.timestamp}</span>
      `;

      if (mailbox === 'inbox' || mailbox === 'archive') {
        
        archiveButton.textContent = email.archived ? 'Unarchive' : 'Archive';
        archiveButton.className = 'btn btn-sm btn-outline-dark';
        archiveButton.style.marginLeft = '10px';

        archiveButton.addEventListener('click', (event) => {
          event.stopPropagation();
          fetch(`/emails/${email.id}`, {
            method: 'PUT',
            body: JSON.stringify({ archived: !email.archived })
          })
          .then(function() { 
            load_mailbox('inbox');
          });
        });
      }
      

      emailElement.appendChild(content);
      if (mailbox === 'inbox' || mailbox === 'archive') emailElement.appendChild(archiveButton);

      document.querySelector('#emails-view').appendChild(emailElement);
    });
  });
}

